import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PWA_NAVIGATION_FALLBACK_DENYLIST } from './config/pwaRoutes';

const route = '/izazov-7-dana-srpski/';
const slug = 'izazov-7-dana-srpski';
const page = readFileSync(resolve(process.cwd(), 'public', slug, 'index.html'), 'utf8');

describe('besplatni sedmodnevni organski roditeljski izazov', () => {
  it('ima indeksabilan canonical URL, sitemap unos i direktnu vezu iz roditeljskog centra', () => {
    expect(page).toContain(`rel="canonical" href="https://slovolov-download.onrender.com${route}"`);
    expect(readFileSync(resolve(process.cwd(), 'public', 'sitemap.xml'), 'utf8'))
      .toContain(`https://slovolov-download.onrender.com${route}`);
    expect(readFileSync(resolve(process.cwd(), 'public', 'materijali-za-roditelje', 'index.html'), 'utf8'))
      .toContain(`href="${route}"`);
    expect(readFileSync(resolve(process.cwd(), 'public', 'srpski-za-decu', 'index.html'), 'utf8'))
      .toContain(`href="${route}"`);
    expect(PWA_NAVIGATION_FALLBACK_DENYLIST.some((pattern) => pattern.test(route))).toBe(true);
  });

  it('pruža sedam konkretnih aktivnosti i besplatne resurse bez prijave ili podataka dece', () => {
    expect(page.match(/<article class="day">/g)).toHaveLength(7);
    expect(page).toContain('bez naloga');
    expect(page).toContain('ne traži podatke o detetu');
    expect(page).toContain('window.print()');
    expect(page).toContain('utm_campaign=seven_days_serbian_2026');
    expect(page).toContain('Premium je opcionalan');
    expect(page).toContain('ne zamenjuje nastavu');
  });
});
