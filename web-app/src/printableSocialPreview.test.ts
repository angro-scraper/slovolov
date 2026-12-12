import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const printableRoutes = [
  'radni-list-slovo-m',
  'radni-list-slovo-s',
  'radni-list-slovo-l',
  'radni-list-brojevi-1-5'
] as const;

describe('pregled linka za radne listove', () => {
  it.each(printableRoutes)('%s ima ilustraciju i opis za deljenje odraslima', (route) => {
    const html = readFileSync(resolve(process.cwd(), 'public', route, 'index.html'), 'utf8');

    expect(html).toContain('<meta property="og:image" content="https://slovolov-download.onrender.com/images/word-park-scene-v1.png" />');
    expect(html).toContain('<meta property="og:image:alt" content="Ilustrovani park za učenje u Slovolovu" />');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(html).toContain('<meta name="twitter:image" content="https://slovolov-download.onrender.com/images/word-park-scene-v1.png" />');
    expect(html).toContain(`<meta property="og:url" content="https://slovolov-download.onrender.com/${route}/" />`);
  });
});
