import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createServer, parseAllowedOrigins, parseBindHost, validateEvent } from './server.mjs';

const origin = 'https://slovolov-download.onrender.com';
const servers = [];

async function listen(options) {
  const server = createServer(options);
  servers.push(server);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  return { server, url: `http://127.0.0.1:${address.port}` };
}

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => new Promise((resolve) => server.close(resolve))));
});

test('requires exact HTTPS origins and rejects path or wildcard', () => {
  assert.deepEqual([...parseAllowedOrigins(`${origin},https://slovolov.example`)], [origin, 'https://slovolov.example']);
  assert.throws(() => parseAllowedOrigins('https://slovolov.example/path'));
  assert.throws(() => parseAllowedOrigins('*'));
});

test('local relay can be bound only to loopback without changing Render default', () => {
  assert.equal(parseBindHost('127.0.0.1'), '127.0.0.1');
  assert.equal(parseBindHost(), '0.0.0.0');
  assert.throws(() => parseBindHost('192.168.2.38'));
});

test('event schema accepts only minimal anonymous funnel fields', () => {
  const event = {
    event_name: 'visitor', anonymous_id: 'a'.repeat(32), source: 'instagram', medium: 'organic', campaign: 'december-2026',
  };
  assert.deepEqual(validateEvent(event), event);
  assert.deepEqual(validateEvent({ ...event, event_name: 'activation' }), { ...event, event_name: 'activation' });
  assert.equal(validateEvent({ ...event, email: 'parent@example.com' }), null);
  assert.equal(validateEvent({ ...event, child_name: 'Mila' }), null);
  assert.equal(validateEvent({ ...event, anonymous_id: 'short' }), null);
  assert.equal(validateEvent({ ...event, event_name: 'subscription_started' }), null);
  assert.equal(validateEvent({ ...event, event_name: 'child_lesson_completed' }), null);
  assert.equal(validateEvent({ ...event, source: 'x'.repeat(81) }), null);
});

test('CORS rejects other sites and health has no upstream dependency', async () => {
  const { url } = await listen({ allowedOrigins: new Set([origin]), apiBaseUrl: 'https://amia.example', projectKey: 'secret', fetchImpl: async () => { throw new Error('must not fetch'); } });
  const health = await fetch(`${url}/healthz`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok', service: 'slovolov-growth-relay' });
  const response = await fetch(`${url}/v1/events`, {
    method: 'POST', headers: { Origin: 'https://other.example', 'Content-Type': 'application/json' },
    body: JSON.stringify({ event_name: 'visitor', anonymous_id: 'a'.repeat(32) }),
  });
  assert.equal(response.status, 403);
  assert.equal(response.headers.get('access-control-allow-origin'), null);
});

test('forwards only anonymous browser funnel events with server-side key and no response details', async () => {
  let observed;
  const { url } = await listen({
    allowedOrigins: new Set([origin]), apiBaseUrl: 'https://amia.example', projectKey: 'server-only-key',
    fetchImpl: async (target, options) => {
      observed = { target, options, payload: JSON.parse(options.body) };
      return new Response('{"accepted":true,"event_id":"private-id"}', { status: 200 });
    },
  });
  const payload = { event_name: 'visitor', anonymous_id: 'b'.repeat(32), source: 'instagram', campaign: 'organic' };
  const response = await fetch(`${url}/v1/events`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  assert.equal(response.status, 202);
  assert.equal(response.headers.get('access-control-allow-origin'), origin);
  assert.deepEqual(await response.json(), { accepted: true });
  assert.equal(observed.target, 'https://amia.example/api/growth/events');
  assert.equal(observed.options.headers['X-AMIA-Project-Key'], 'server-only-key');
  assert.deepEqual(observed.payload, { ...payload, medium: '' });
  const activation = await fetch(`${url}/v1/events`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, event_name: 'activation' }),
  });
  assert.equal(activation.status, 202);
  assert.equal(observed.payload.event_name, 'activation');
});

test('rejects browser-reported purchases before forwarding', async () => {
  let fetchCount = 0;
  const { url } = await listen({
    allowedOrigins: new Set([origin]), apiBaseUrl: 'https://amia.example', projectKey: 'server-only-key',
    fetchImpl: async () => { fetchCount += 1; return new Response('{}', { status: 200 }); },
  });
  const response = await fetch(`${url}/v1/events`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ event_name: 'subscription_started', anonymous_id: 'x'.repeat(20) }),
  });
  assert.equal(response.status, 422);
  assert.equal(fetchCount, 0);
});

test('fails closed on invalid events, non-JSON and upstream errors', async () => {
  const { url } = await listen({
    allowedOrigins: new Set([origin]), apiBaseUrl: 'https://amia.example', projectKey: 'server-only-key',
    fetchImpl: async () => new Response('', { status: 401 }),
  });
  const invalid = await fetch(`${url}/v1/events`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ event_name: 'visitor', anonymous_id: 'x'.repeat(20), profile_name: 'child' }),
  });
  assert.equal(invalid.status, 422);
  const contentType = await fetch(`${url}/v1/events`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'text/plain' }, body: 'x',
  });
  assert.equal(contentType.status, 415);
  const upstream = await fetch(`${url}/v1/events`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ event_name: 'visitor', anonymous_id: 'x'.repeat(20) }),
  });
  assert.equal(upstream.status, 502);
  assert.deepEqual(await upstream.json(), { error: 'growth_upstream_unavailable' });
});

test('rate limit bounds bursts', async () => {
  const { url } = await listen({
    allowedOrigins: new Set([origin]), apiBaseUrl: 'https://amia.example', projectKey: 'server-only-key', maxEventsPerWindow: 1,
    fetchImpl: async () => new Response('{}', { status: 200 }),
  });
  const send = () => fetch(`${url}/v1/events`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ event_name: 'visitor', anonymous_id: 'x'.repeat(20) }),
  });
  assert.equal((await send()).status, 202);
  assert.equal((await send()).status, 429);
});
