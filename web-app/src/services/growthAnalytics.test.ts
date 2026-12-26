import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { recordActivationIfConsented, recordGrowthEvent, recordVisitorIfConsented } from './growthAnalytics';

describe('Slovolov consent-based growth events', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.stubEnv('VITE_SLOVOLOV_GROWTH_RELAY_URL', 'https://slovolov-growth-relay.onrender.com');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 202 })));
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it('ne šalje događaje bez roditeljskog pristanka', async () => {
    await expect(recordGrowthEvent('visitor', false)).resolves.toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('po pristanku šalje samo sesijski ID i ograničenu UTM atribuciju', async () => {
    window.history.replaceState({}, '', '/?utm_source=instagram&utm_medium=organic&utm_campaign=slovolov-2026&email=parent%40example.com');
    await expect(recordGrowthEvent('visitor', true)).resolves.toBe(true);
    const [url, options] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe('https://slovolov-growth-relay.onrender.com/v1/events');
    expect(options?.credentials).toBe('omit');
    const body = JSON.parse(String(options?.body));
    expect(body).toMatchObject({ event_name: 'visitor', source: 'instagram', medium: 'organic', campaign: 'slovolov-2026' });
    expect(body.anonymous_id).toMatch(/^[a-z0-9]{16,80}$/i);
    expect(JSON.stringify(body)).not.toContain('parent@example.com');
    expect(Object.keys(body).sort()).toEqual(['anonymous_id', 'campaign', 'event_name', 'medium', 'source']);
  });

  it('ne duplira posetu u istoj sesiji', async () => {
    await recordVisitorIfConsented(true);
    await recordVisitorIfConsented(true);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('aktivaciju šalje jednom i tek posle potvrđene posete, bez podataka o detetu', async () => {
    await expect(recordActivationIfConsented(() => false)).resolves.toBe(false);
    expect(fetch).not.toHaveBeenCalled();
    await expect(recordActivationIfConsented(() => true)).resolves.toBe(true);
    await expect(recordActivationIfConsented(() => true)).resolves.toBe(true);
    expect(fetch).toHaveBeenCalledTimes(2);
    const first = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body));
    const second = JSON.parse(String(vi.mocked(fetch).mock.calls[1][1]?.body));
    expect([first.event_name, second.event_name]).toEqual(['visitor', 'activation']);
    expect(second.anonymous_id).toBe(first.anonymous_id);
    expect(Object.keys(second).sort()).toEqual(['anonymous_id', 'campaign', 'event_name', 'medium', 'source']);
  });

  it('ne šalje aktivaciju ako se pristanak opozove dok poseta čeka', async () => {
    let finishVisitor!: (response: Response) => void;
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((resolve) => { finishVisitor = resolve; })));
    let consent = true;
    const activation = recordActivationIfConsented(() => consent);
    consent = false;
    finishVisitor(new Response(null, { status: 202 }));
    await expect(activation).resolves.toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

});
