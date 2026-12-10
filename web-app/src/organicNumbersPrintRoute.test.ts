import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PWA_NAVIGATION_FALLBACK_DENYLIST } from './config/pwaRoutes';

const route = '/radni-list-brojevi-1-5/';

describe('Besplatni radni list za brojeve 1–5', () => {
  it('ima samostalnu rutu koju PWA ne prepisuje', () => {
    expect(PWA_NAVIGATION_FALLBACK_DENYLIST.some((pattern) => pattern.test(route))).toBe(true);
    const sitemap = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    expect(sitemap).toContain(`https://slovolov-download.onrender.com${route}`);
  });

  it('daje stvarnu vežbu za štampu i merljiv put do prodavnice', () => {
    const sheet = readFileSync(resolve(process.cwd(), 'public/radni-list-brojevi-1-5/index.html'), 'utf8');
    const guide = readFileSync(resolve(process.cwd(), 'public/vodic-brojevi-na-srpskom-deca/index.html'), 'utf8');
    expect(sheet).toContain('<title>Brojevi 1 do 5');
    expect(sheet).toContain('Nije potreban nalog.');
    expect(sheet).toContain('onclick="window.print()"');
    expect(sheet).toContain('@media print');
    expect(sheet).toContain('utm_campaign=sr_numbers_sheet_2026');
    expect(sheet).toContain('opcioni Premium plan');
    for (const count of [1, 2, 3, 4, 5]) {
      const task = sheet.match(new RegExp(`<div class="task" data-count="${count}">([\\s\\S]*?)</svg>`));
      expect(task, `Nedostaje red sa ${count} balona`).not.toBeNull();
      expect(task?.[1].match(/<use /g)?.length).toBe(count);
    }
    expect(sheet).toContain('Nacrtaj četiri svoja balona');
    expect(guide).toContain(`href="${route}"`);
  });
});
