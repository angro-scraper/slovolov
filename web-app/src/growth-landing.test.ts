import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const germanLanding = readFileSync(resolve(process.cwd(), 'public', 'de', 'index.html'), 'utf8');

describe('Slovolov DE acquisition landing page', () => {
  it('sends Android visitors to the Play listing with a unique, valid UTM campaign', () => {
    expect(germanLanding).toContain(
      'href="https://play.google.com/store/apps/details?id=rs.slovolov.app&amp;utm_source=organic_web&amp;utm_medium=landing_page&amp;utm_campaign=de_diaspora_2026&amp;utm_content=hero_play"'
    );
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

  it('discloses the verified Swiss iOS price and avoids an unverified Play price', () => {
    expect(germanLanding).toContain('CHF&nbsp;3,00 im App Store');
    expect(germanLanding).not.toContain('CHF&nbsp;3,60 bei Google Play');
    expect(germanLanding).toContain('Bei Google Play hängt das konkrete Kaufmodell von der verfügbaren App-Version');
    expect(germanLanding).toContain('monatlich automatisch');
    expect(germanLanding).toContain('bis es im jeweiligen Store gekündigt wird');
    expect(germanLanding).toContain('Der Store zeigt vor dem Kauf den für Konto und Land geltenden Preis');
  });
});
