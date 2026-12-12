import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PWA_NAVIGATION_FALLBACK_DENYLIST } from './config/pwaRoutes';

describe('Organski vodič i radni list', () => {
  it.each([
    '/vodic-azbuka-srpski-deca/',
    '/radni-list-slovo-m/',
    '/radni-list-slovo-s/',
    '/radni-list-slovo-l/'
  ])(
    'ne zamenjuje %s PWA početnim ekranom',
    (path) => {
      expect(PWA_NAVIGATION_FALLBACK_DENYLIST.some((pattern) => pattern.test(path))).toBe(true);
    }
  );

  it('ne isključuje redovne rute aplikacije', () => {
    expect(PWA_NAVIGATION_FALLBACK_DENYLIST.some((pattern) => pattern.test('/letters'))).toBe(false);
  });

  it.each([
    { slug: 'm', word: 'medved', cyrillic: 'М', campaign: 'sr_letter_m_2026' },
    { slug: 's', word: 'sova', cyrillic: 'С', campaign: 'sr_letter_s_2026' },
    { slug: 'l', word: 'lopta', cyrillic: 'Л', campaign: 'sr_letter_l_2026' }
  ])('radni list za $word je samostalna, merljiva vežba za štampu', ({ slug, word, cyrillic, campaign }) => {
    const sheet = readFileSync(resolve(process.cwd(), `public/radni-list-slovo-${slug}/index.html`), 'utf8');
    const sitemap = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    const guide = readFileSync(resolve(process.cwd(), 'public/vodic-azbuka-srpski-deca/index.html'), 'utf8');
    expect(sheet).toContain(`<title>Slovo ${slug.toUpperCase()}`);
    expect(sheet.toLowerCase()).toContain(word);
    expect(sheet).toContain(cyrillic);
    expect(sheet).toContain('role="img"');
    expect(sheet).toContain('grid-template-columns: repeat(4, minmax(0, 1fr))');
    expect(sheet).toContain('<div class="letters">');
    expect(sheet).toContain('@media print');
    expect(sheet).toContain('onclick="window.print()"');
    expect(sheet).toContain('Nije potreban nalog.');
    expect(sheet).toContain(`utm_campaign=${campaign}`);
    expect(sheet).toContain('opcioni Premium plan');
    expect(sitemap).toContain(`https://slovolov-download.onrender.com/radni-list-slovo-${slug}/`);
    expect(guide).toContain(`href="/radni-list-slovo-${slug}/"`);
  });
});
