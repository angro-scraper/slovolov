import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PWA_NAVIGATION_FALLBACK_DENYLIST } from './config/pwaRoutes';

describe('Organski vodič i radni list', () => {
  it.each(['/vodic-azbuka-srpski-deca/', '/radni-list-slovo-m/'])(
    'ne zamenjuje %s PWA početnim ekranom',
    (path) => {
      expect(PWA_NAVIGATION_FALLBACK_DENYLIST.some((pattern) => pattern.test(path))).toBe(true);
    }
  );

  it('ne isključuje redovne rute aplikacije', () => {
    expect(PWA_NAVIGATION_FALLBACK_DENYLIST.some((pattern) => pattern.test('/letters'))).toBe(false);
  });

  it('radni list je u mapi sajta i povezan sa vodičem', () => {
    const sheet = readFileSync(resolve(process.cwd(), 'public/radni-list-slovo-m/index.html'), 'utf8');
    const sitemap = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    const guide = readFileSync(resolve(process.cwd(), 'public/vodic-azbuka-srpski-deca/index.html'), 'utf8');
    expect(sheet).toContain('onclick="window.print()"');
    expect(sheet).toContain('Nije potreban nalog.');
    expect(sheet).toContain('utm_campaign=sr_letter_m_2026');
    expect(sheet).toContain('opcioni Premium plan');
    expect(sitemap).toContain('https://slovolov-download.onrender.com/radni-list-slovo-m/');
    expect(guide).toContain('href="/radni-list-slovo-m/"');
  });
});
