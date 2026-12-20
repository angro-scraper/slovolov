import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const germanLanding = readFileSync(resolve(process.cwd(), 'public', 'de', 'index.html'), 'utf8');
const serbianLanding = readFileSync(resolve(process.cwd(), 'public', 'srpski-za-decu', 'index.html'), 'utf8');
const storeAttribution = readFileSync(resolve(process.cwd(), 'public', 'scripts', 'store-attribution.js'), 'utf8');
const defaultPlayHref = 'https://play.google.com/store/apps/details?id=rs.slovolov.app&utm_source=organic_web&utm_medium=landing_page&utm_campaign=de_diaspora_2026&utm_content=hero_play';

function playHrefFor(search: string, href = defaultPlayHref): string {
  const link = { href };
  runInNewContext(storeAttribution, {
    URL,
    URLSearchParams,
    window: { location: { search } },
    document: { querySelectorAll: () => [link] },
  });
  return link.href;
}

describe('Slovolov DE acquisition landing page', () => {
  it('offers a direct follow link to the official Slovolov Facebook page on both parent landings', () => {
    const officialFacebook = 'https://www.facebook.com/profile.php?id=61597824927629';
    expect(serbianLanding).toContain(officialFacebook);
    expect(serbianLanding).toContain('Zapratite Slovolov na Facebook-u');
    expect(germanLanding).toContain(officialFacebook);
    expect(germanLanding).toContain('Slovolov auf Facebook folgen');
    expect(serbianLanding).toContain('rel="noopener noreferrer"');
    expect(germanLanding).toContain('rel="noopener noreferrer"');
  });

  it('sends Android visitors to the Play listing with a unique, valid UTM campaign', () => {
    expect(germanLanding).toContain(
      'href="https://play.google.com/store/apps/details?id=rs.slovolov.app&amp;utm_source=organic_web&amp;utm_medium=landing_page&amp;utm_campaign=de_diaspora_2026&amp;utm_content=hero_play"'
    );
    expect(germanLanding).toContain('data-store-attribution="play"');
    expect(germanLanding).toContain('<script src="/scripts/store-attribution.js" defer></script>');
  });

  it('keeps Facebook campaign attribution when a parent follows the landing-page Play link', () => {
    const playLink = new URL(playHrefFor('?utm_source=facebook&utm_medium=organic_social&utm_campaign=fb_follow_jan&utm_content=family_game'));
    expect(playLink.searchParams.get('utm_source')).toBe('facebook');
    expect(playLink.searchParams.get('utm_medium')).toBe('organic_social');
    expect(playLink.searchParams.get('utm_campaign')).toBe('fb_follow_jan');
    expect(playLink.searchParams.get('utm_content')).toBe('family_game');
  });

  it('keeps Facebook campaign attribution on the primary Serbian parent landing page', () => {
    expect(serbianLanding).toContain('data-store-attribution="play"');
    expect(serbianLanding).toContain('<script src="/scripts/store-attribution.js" defer></script>');
    const playLink = new URL(playHrefFor(
      '?utm_source=facebook&utm_medium=organic_social&utm_campaign=sr_family_challenge&utm_content=follow_post',
      'https://play.google.com/store/apps/details?id=rs.slovolov.app&utm_source=organic_web&utm_medium=landing_page&utm_campaign=sr_diaspora_2026&utm_content=hero_play',
    ));
    expect(playLink.searchParams.get('utm_source')).toBe('facebook');
    expect(playLink.searchParams.get('utm_campaign')).toBe('sr_family_challenge');
    expect(playLink.searchParams.get('utm_content')).toBe('follow_post');
  });

  it('keeps the page defaults for direct visits and rejects unsafe incoming tracking values', () => {
    const directLink = new URL(playHrefFor(''));
    expect(directLink.searchParams.get('utm_source')).toBe('organic_web');
    expect(directLink.searchParams.get('utm_campaign')).toBe('de_diaspora_2026');

    const safeLink = new URL(playHrefFor('?utm_source=%3Cscript%3E&utm_campaign=facebook%20spam'));
    expect(safeLink.searchParams.get('utm_source')).toBe('organic_web');
    expect(safeLink.searchParams.get('utm_campaign')).toBe('de_diaspora_2026');
  });

  it('offers the correct App Store listing for Germany, Austria, and Switzerland', () => {
    for (const country of ['de', 'at', 'ch']) {
      expect(germanLanding).toContain(`href="https://apps.apple.com/${country}/app/slovolov/id6795110827"`);
    }
  });

  it('clearly discloses that the app and learning content are Serbian', () => {
    expect(germanLanding).toContain('Slovolov ist eine Lern-App auf Serbisch.');
    expect(germanLanding).toContain('Die Lerninhalte sind auf Serbisch.');
    expect(germanLanding).toContain('Die App übt sowohl die kyrillische als auch die lateinische Schrift');
  });

  it('does not imply that the German landing page changes the app language', () => {
    expect(germanLanding).toContain('diese deutsche Seite erklärt das Angebot für Eltern.');
    expect(germanLanding).not.toContain('App in deutscher Sprache');
  });

  it('discloses Swiss store-specific prices and subscription renewal terms', () => {
    expect(germanLanding).toContain('CHF&nbsp;3,00 im App Store');
    expect(germanLanding).toContain('CHF&nbsp;3,60 bei Google Play');
    expect(germanLanding).toContain('monatlich automatisch');
    expect(germanLanding).toContain('bis es im jeweiligen Store gekündigt wird');
    expect(germanLanding).toContain('Der Store zeigt vor dem Kauf den für Konto und Land geltenden Preis');
  });
});
