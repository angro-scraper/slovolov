export type GrowthEventName = 'visitor' | 'activation';

type GrowthEvent = {
  event_name: GrowthEventName;
  anonymous_id: string;
  source: string;
  medium: string;
  campaign: string;
};

const SESSION_ID_KEY = 'slovolov-growth-session-v1';
const VISITOR_SENT_KEY = 'slovolov-growth-visitor-sent-v1';
const ACTIVATION_SENT_KEY = 'slovolov-growth-activation-sent-v1';
let memorySessionId = '';
let visitorRequest: Promise<boolean> | null = null;
let activationRequest: Promise<boolean> | null = null;

function safeCampaignValue(value: string | null): string {
  if (!value) return '';
  return value.trim().replace(/[^\p{L}\p{N} ._:/-]/gu, '').slice(0, 80);
}

function getSessionId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (stored && /^[A-Za-z0-9_-]{16,80}$/.test(stored)) return stored;
    const created = globalThis.crypto?.randomUUID?.().replaceAll('-', '')
      ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
    window.sessionStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    if (!memorySessionId) {
      memorySessionId = globalThis.crypto?.randomUUID?.().replaceAll('-', '')
        ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
    }
    return memorySessionId;
  }
}

function relayEndpoint(): string | null {
  const configured = import.meta.env.VITE_SLOVOLOV_GROWTH_RELAY_URL?.trim();
  if (!configured) return null;
  try {
    const url = new URL(configured);
    if (url.protocol !== 'https:' && !(import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(url.hostname))) return null;
    return `${url.origin}/v1/events`;
  } catch {
    return null;
  }
}

function eventPayload(eventName: GrowthEventName, anonymousId: string): GrowthEvent {
  const params = new URLSearchParams(window.location.search);
  return {
    event_name: eventName,
    anonymous_id: anonymousId,
    source: safeCampaignValue(params.get('utm_source')),
    medium: safeCampaignValue(params.get('utm_medium')),
    campaign: safeCampaignValue(params.get('utm_campaign')),
  };
}

export async function recordGrowthEvent(eventName: GrowthEventName, consent: boolean): Promise<boolean> {
  if (!consent || typeof window === 'undefined') return false;
  const endpoint = relayEndpoint();
  const anonymousId = getSessionId();
  if (!endpoint || !anonymousId) return false;
  const sentKey = eventName === 'visitor' ? VISITOR_SENT_KEY : ACTIVATION_SENT_KEY;
  try {
    if (window.sessionStorage.getItem(sentKey) === '1') return true;
  } catch { /* The event can still be sent with an in-memory session ID. */ }
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventPayload(eventName, anonymousId)),
      keepalive: true,
    });
    if (!response.ok) return false;
    try { window.sessionStorage.setItem(sentKey, '1'); } catch { /* no persistent retry marker */ }
    return true;
  } catch {
    return false;
  }
}

export function recordVisitorIfConsented(consent: boolean): Promise<boolean> {
  if (!consent) return Promise.resolve(false);
  if (!visitorRequest) {
    visitorRequest = recordGrowthEvent('visitor', true).finally(() => { visitorRequest = null; });
  }
  return visitorRequest;
}

export function recordActivationIfConsented(isConsented: () => boolean): Promise<boolean> {
  if (!isConsented()) return Promise.resolve(false);
  if (!activationRequest) {
    activationRequest = (async () => {
      // The visitor must be accepted first so the funnel has a real first step.
      if (!await recordVisitorIfConsented(true) || !isConsented()) return false;
      return recordGrowthEvent('activation', true);
    })().finally(() => { activationRequest = null; });
  }
  return activationRequest;
}
