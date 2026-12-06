import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const readListing = (path: string) => readFile(path, 'utf8');

describe('Store-Metadaten erklären das aktuelle Premium-Angebot korrekt', () => {
  it('Google Play Serbisch nennt Abo, mögliche Probe und Store-Konditionen statt Einmalkauf', async () => {
    const [full, short] = await Promise.all([
      readListing('store-listing/google-play/sr-Latn/full-description.txt'),
      readListing('store-listing/google-play/sr-Latn/short-description.txt')
    ]);

    expect(full).toContain('opcionalna mesečna pretplata');
    expect(full).toContain('7 dana besplatne probe');
    expect(full).toContain('automatski obnavlja mesečno');
    expect(full).toContain('pre potvrde kupovine');
    expect(full).toContain('Prvih 7 slova, brojevi 0–10 i prve 3 priče');
    expect(full).not.toMatch(/nema pretplate|jednokratna kupovina|Slovolov Family/i);
    expect(short.trim().length).toBeLessThanOrEqual(80);
  });

  it('Google Play nemački listing je iskren o jeziku aplikacije i pretplati', async () => {
    const [title, short, full] = await Promise.all([
      readListing('store-listing/google-play/de-DE/title.txt'),
      readListing('store-listing/google-play/de-DE/short-description.txt'),
      readListing('store-listing/google-play/de-DE/full-description.txt')
    ]);

    expect(title.trim().length).toBeLessThanOrEqual(30);
    expect(short.trim().length).toBeLessThanOrEqual(80);
    expect(full).toContain('Lerninhalte sind auf Serbisch');
    expect(full).toContain('optionales Monatsabo');
    expect(full).toContain('7-tägige kostenlose Probe anbieten');
    expect(full).toContain('automatisch monatlich');
    expect(full).toContain('Den für Land und Konto geltenden Preis');
    expect(full).not.toMatch(/kein Abo|Einmalkauf|Slovolov Family/i);
  });

  it('Apple Serbisch beschreibt die wiederkehrende Store-Abrechnung korrekt', async () => {
    const description = await readListing('store-listing/apple/sr-Latn/description.txt');

    expect(description).toContain('opcionalna mesečna pretplata');
    expect(description).toContain('7 dana besplatne probe');
    expect(description).toContain('automatski obnavlja mesečno');
    expect(description).toContain('Apple naloga');
    expect(description).not.toMatch(/nema pretplate|jednokratna kupovina|Slovolov Family/i);
  });
});
