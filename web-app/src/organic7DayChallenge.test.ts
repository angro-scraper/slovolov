import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PWA_NAVIGATION_FALLBACK_DENYLIST } from './config/pwaRoutes';

const route = '/izazov-7-dana-srpski/';
const slug = 'izazov-7-dana-srpski';
const page = readFileSync(resolve(process.cwd(), 'public', slug, 'index.html'), 'utf8');

describe('besplatni sedmodnevni organski roditeljski izazov', () => {
  it('nudi nemački izazov za porodice dijaspore sa lokalizovanim canonical URL-om i store CTA linkovima', () => {
    const germanRoute = '/de/7-tage-serbisch-spielerisch/';
    const germanPage = readFileSync(resolve(process.cwd(), 'public', 'de', '7-tage-serbisch-spielerisch', 'index.html'), 'utf8');
    const sitemap = readFileSync(resolve(process.cwd(), 'public', 'sitemap.xml'), 'utf8');

    expect(germanPage).toContain('<html lang="de">');
    expect(germanPage).toContain(`rel="canonical" href="https://slovolov-download.onrender.com${germanRoute}"`);
    expect(germanPage).toContain('hreflang="sr-Latn"');
    expect(germanPage).toContain('utm_content=challenge_cta_de');
    expect(germanPage).toContain('https://apps.apple.com/app/slovolov/id6795110827');
    expect(germanPage.match(/<article class="day">/g)).toHaveLength(7);
    expect(germanPage).toContain('href="/izazov-7-dana-srpski/"');
    expect(germanPage).toContain('id="share-challenge"');
    expect(germanPage).toContain('aria-live="polite"');
    expect(germanPage).toContain('navigator.share(shareData)');
    expect(germanPage).toContain('navigator.clipboard.writeText(shareData.url)');
    expect(germanPage).toContain('Plan teilen');
    expect(readFileSync(resolve(process.cwd(), 'public', 'de', 'index.html'), 'utf8'))
      .toContain(`href="${germanRoute}"`);
    expect(sitemap).toContain(`https://slovolov-download.onrender.com${germanRoute}`);

    const hrefs = [...germanPage.matchAll(/href="(?<href>\/[^"]*)"/g)]
      .map((match) => match.groups?.href)
      .filter((href): href is string => Boolean(href));

    for (const href of hrefs) {
      const path = href.split(/[?#]/, 1)[0].replace(/^\/+/, '');
      const target = /\.[a-z0-9]+$/i.test(path)
        ? resolve(process.cwd(), 'public', path)
        : resolve(process.cwd(), 'public', path, 'index.html');
      expect(existsSync(target), `${href} should resolve to ${target}`).toBe(true);
    }
  });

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

  it('sve interne rute i resursi sa izazova postoje u javnom sadržaju', () => {
    const hrefs = [...page.matchAll(/href="(?<href>\/[^\"]*)"/g)]
      .map((match) => match.groups?.href)
      .filter((href): href is string => Boolean(href));

    expect(hrefs.length).toBeGreaterThan(0);

    for (const href of hrefs) {
      const path = href.split(/[?#]/, 1)[0].replace(/^\/+/, '');
      const target = path && /\.[a-z0-9]+$/i.test(path)
        ? resolve(process.cwd(), 'public', path)
        : resolve(process.cwd(), 'public', path, 'index.html');

      expect(existsSync(target), `${href} should resolve to ${target}`).toBe(true);
    }
  });

  it('omogućava odraslom da podeli izazov bez naloga i bez praćenja', () => {
    expect(page).toContain('id="share-challenge"');
    expect(page).toContain('aria-live="polite"');
    expect(page).toContain('navigator.share(shareData)');
    expect(page).toContain('navigator.clipboard?.writeText)');
    expect(page).toContain('navigator.clipboard.writeText(shareData.url)');
    expect(page).toContain('const canonicalUrl = document.querySelector');
    expect(page).toContain('Podeli izazov');
  });
});
