import http from 'node:http';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Parent-consented browser traffic is approximate. No child identity, lesson,
// game name, purchase or subscription state is accepted through this relay.
const EVENT_NAMES = new Set(['visitor', 'activation']);
const EVENT_FIELDS = new Set(['event_name', 'anonymous_id', 'source', 'medium', 'campaign', 'occurred_at']);
const MAX_BODY_BYTES = 4096;
const WINDOW_MS = 60_000;
const MAX_EVENTS_PER_WINDOW = 120;

function safeText(value, maxLength) {
  return typeof value === 'string'
    && value.length <= maxLength
    && /^[\p{L}\p{N} ._:/-]*$/u.test(value);
}

export function parseAllowedOrigins(raw) {
  const origins = new Set(String(raw ?? '').split(',').map((item) => item.trim()).filter(Boolean));
  if (origins.size === 0) throw new Error('SLOVOLOV_ALLOWED_ORIGINS is required.');
  for (const origin of origins) {
    let parsed;
    try { parsed = new URL(origin); } catch { throw new Error('Allowed origins must be exact origins.'); }
    if (parsed.protocol !== 'https:' || parsed.origin !== origin || parsed.pathname !== '/') {
      throw new Error('Allowed origins must be exact HTTPS origins without a path.');
    }
  }
  return origins;
}

export function parseBindHost(raw) {
  const host = String(raw ?? '0.0.0.0').trim();
  if (!['0.0.0.0', '127.0.0.1', '::1'].includes(host)) {
    throw new Error('Relay bind host must be an explicit loopback or Render listener.');
  }
  return host;
}

export function validateEvent(value, now = Date.now()) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (Object.keys(value).some((key) => !EVENT_FIELDS.has(key))) return null;
  if (!EVENT_NAMES.has(value.event_name)) return null;
  if (typeof value.anonymous_id !== 'string' || !/^[A-Za-z0-9_-]{16,80}$/.test(value.anonymous_id)) return null;
  for (const field of ['source', 'medium', 'campaign']) {
    if (value[field] !== undefined && !safeText(value[field], 80)) return null;
  }
  if (value.occurred_at !== undefined
      && (!Number.isSafeInteger(value.occurred_at)
        || value.occurred_at < Math.floor(now / 1000) - 30 * 86400
        || value.occurred_at > Math.floor(now / 1000) + 300)) return null;
  return {
    event_name: value.event_name,
    anonymous_id: value.anonymous_id,
    source: value.source ?? '',
    medium: value.medium ?? '',
    campaign: value.campaign ?? '',
    ...(value.occurred_at === undefined ? {} : { occurred_at: value.occurred_at }),
  };
}

function validateTarget(raw) {
  const target = new URL(raw);
  if (target.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(target.hostname)) {
    throw new Error('AMIA growth API must use HTTPS.');
  }
  if (target.username || target.password || target.search || target.hash) {
    throw new Error('AMIA growth API URL must not contain credentials or query data.');
  }
  return target.href.replace(/\/$/, '');
}

function sendJson(response, status, value, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  response.end(JSON.stringify(value));
}

export function createServer({
  allowedOrigins,
  apiBaseUrl,
  projectKey,
  fetchImpl = fetch,
  now = () => Date.now(),
  maxEventsPerWindow = MAX_EVENTS_PER_WINDOW,
} = {}) {
  const origins = allowedOrigins instanceof Set ? allowedOrigins : parseAllowedOrigins(allowedOrigins);
  if (!apiBaseUrl || !projectKey) throw new Error('AMIA growth API URL and project key are required.');
  const target = `${validateTarget(apiBaseUrl)}/api/growth/events`;
  let windowStarted = now();
  let eventsInWindow = 0;

  return http.createServer(async (request, response) => {
    const origin = request.headers.origin;
    const cors = origin && origins.has(origin)
      ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
      : {};

    if (request.url === '/healthz' && request.method === 'GET') {
      return sendJson(response, 200, { status: 'ok', service: 'slovolov-growth-relay' });
    }
    if (request.url !== '/v1/events') return sendJson(response, 404, { error: 'not_found' });
    if (request.method === 'OPTIONS') {
      if (!origin || !origins.has(origin)) return sendJson(response, 403, { error: 'origin_not_allowed' });
      response.writeHead(204, {
        ...cors,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
        'Cache-Control': 'no-store',
      });
      return response.end();
    }
    if (request.method !== 'POST') return sendJson(response, 405, { error: 'method_not_allowed' }, cors);
    if (!origin || !origins.has(origin)) return sendJson(response, 403, { error: 'origin_not_allowed' });
    if (!String(request.headers['content-type'] ?? '').toLowerCase().startsWith('application/json')) {
      return sendJson(response, 415, { error: 'application_json_required' }, cors);
    }
    const length = Number(request.headers['content-length'] ?? 0);
    if (Number.isFinite(length) && length > MAX_BODY_BYTES) return sendJson(response, 413, { error: 'payload_too_large' }, cors);

    let raw = '';
    try {
      for await (const chunk of request) {
        raw += chunk.toString('utf8');
        if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
          request.destroy();
          return sendJson(response, 413, { error: 'payload_too_large' }, cors);
        }
      }
    } catch {
      return sendJson(response, 400, { error: 'invalid_request' }, cors);
    }
    let incoming;
    try { incoming = JSON.parse(raw); } catch { return sendJson(response, 400, { error: 'invalid_json' }, cors); }
    const event = validateEvent(incoming, now());
    if (!event) return sendJson(response, 422, { error: 'invalid_event' }, cors);

    const current = now();
    if (current - windowStarted >= WINDOW_MS || current < windowStarted) {
      windowStarted = current;
      eventsInWindow = 0;
    }
    eventsInWindow += 1;
    if (eventsInWindow > maxEventsPerWindow) return sendJson(response, 429, { error: 'rate_limited' }, cors);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const upstream = await fetchImpl(target, {
        method: 'POST',
        redirect: 'error',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'X-AMIA-Project-Key': projectKey,
        },
        body: JSON.stringify(event),
      });
      if (!upstream.ok) return sendJson(response, 502, { error: 'growth_upstream_unavailable' }, cors);
      return sendJson(response, 202, { accepted: true }, cors);
    } catch {
      return sendJson(response, 502, { error: 'growth_upstream_unavailable' }, cors);
    } finally {
      clearTimeout(timeout);
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const allowedOrigins = parseAllowedOrigins(process.env.SLOVOLOV_ALLOWED_ORIGINS);
  const server = createServer({
    allowedOrigins,
    apiBaseUrl: process.env.AMIA_GROWTH_API_URL,
    projectKey: process.env.AMIA_PROJECT_GROWTH_KEY,
  });
  const port = Number(process.env.PORT ?? 10000);
  const host = parseBindHost(process.env.RELAY_BIND_HOST);
  server.listen(port, host, () => process.stdout.write(`growth relay listening on ${host}:${port}\n`));
}
