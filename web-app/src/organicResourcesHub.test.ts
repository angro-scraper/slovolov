import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PWA_NAVIGATION_FALLBACK_DENYLIST } from './config/pwaRoutes';

const route = '/materijali-za-roditelje/';
const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('organski paket materijala za odrasle', () => {
  it('ostaje samostalna indeksabilna stranica i ulaz sa početne strane', () => {
    expect(PWA_NAVIGATION_FALLBACK_DENYLIST.some((pattern) => pattern.test(route))).toBe(true);
    expect(read('public/sitemap.xml')).toContain(`https://slovolov-download.onrender.com${route}`);
    expect(read('public/srpski-za-decu/index.html')).toContain(`href="${route}"`);
    expect(read('public/materijali-za-roditelje/index.html')).toContain(`rel="canonical" href="https://slovolov-download.onrender.com${route}"`);
  });

  it('povezuje četiri stvarna besplatna radna lista i odvojeno meri Play ulaz', () => {
    const hub = read('public/materijali-za-roditelje/index.html');
    for (const slug of ['radni-list-slovo-m', 'radni-list-slovo-s', 'radni-list-slovo-l', 'radni-list-brojevi-1-5']) {
      expect(hub).toContain(`href="/${slug}/"`);
      expect(read(`public/${slug}/index.html`)).toContain('<main>');
    }
    expect(hub).toContain('utm_campaign=sr_teacher_pack_2026');
    expect(hub).toContain('Premium je opcion');
    expect(hub).not.toContain('podaci učenika');
  });

  it('nudi roditeljima direktan link do zvanične Slovolov Facebook stranice', () => {
    const hub = read('public/materijali-za-roditelje/index.html');
    expect(hub).toContain('href="https://www.facebook.com/profile.php?id=61597824927629"');
    expect(hub).toContain('Zapratite Slovolov na Facebook-u');
    expect(hub).toContain('rel="noopener noreferrer"');
  });
});
