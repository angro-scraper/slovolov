import { describe, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';

describe('Slovolov pretplatnički uslovi', () => {
  it('navodi obe prodavnice i ne obećava regionalno nedostupnu cenu ili probu', async () => {
    const terms = await readFile('public/terms.html', 'utf8');

    expect(terms).toContain('Apple App Store');
    expect(terms).toContain('Google Play');
    expect(terms).toContain('konačnu cenu za zemlju i nalog');
    expect(terms).toContain('Sedmodnevna besplatna proba može biti dostupna samo kada je prodavnica prikaže');
    expect(terms).toContain('automatski naplaćuje i obnavlja po mesečnoj ceni');
    expect(terms).not.toContain('iOS pretplata od 3,99 €');
  });
});
