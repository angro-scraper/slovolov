import { useState } from 'react';

export type ParentShareLanguage = 'sr' | 'en' | 'de' | 'fr';

export const PARENT_SHARE_LINKS = {
  googlePlay: 'https://play.google.com/store/apps/details?id=rs.slovolov.app&utm_source=parent_share&utm_campaign=organic_parent_2026',
  appStore: 'https://apps.apple.com/rs/app/slovolov/id6795110827'
} as const;

const shareCopy: Record<ParentShareLanguage, string> = {
  sr: 'Slovolov je aplikacija na srpskom za vežbanje ćirilice, latinice, pisanja, brojeva, igara, čitanja i priča.',
  en: 'Slovolov is an app in Serbian for practising Cyrillic, Latin letters, writing, numbers, games, reading and stories.',
  de: 'Slovolov ist eine App auf Serbisch zum Üben der kyrillischen und lateinischen Schrift, Schreiben, Zahlen, Spiele, Lesen und Geschichten.',
  fr: 'Slovolov est une application en serbe pour pratiquer les alphabets cyrillique et latin, l’écriture, les nombres, les jeux, la lecture et les histoires.'
};

const storeCards = [
  { id: 'googlePlay', label: 'Google Play', url: PARENT_SHARE_LINKS.googlePlay },
  { id: 'appStore', label: 'App Store', url: PARENT_SHARE_LINKS.appStore }
] as const;

export function ParentShare({ language = 'sr' }: { language?: ParentShareLanguage }) {
  const [status, setStatus] = useState('');

  const share = async (url: string, storeLabel: string) => {
    setStatus('');
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Slovolov', text: shareCopy[language], url });
        setStatus(`Link za ${storeLabel} je spreman za deljenje.`);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API nije dostupan.');
      await navigator.clipboard.writeText(url);
      setStatus(`Link za ${storeLabel} je kopiran.`);
    } catch {
      setStatus(`Automatsko deljenje nije dostupno. Izaberite ${storeLabel} link ispod.`);
    }
  };

  return (
    <section className="parent-share-section" aria-labelledby="parent-share-heading">
      <div>
        <h2 id="parent-share-heading">Podeli Slovolov</h2>
        <p>Preporuku i prodavničke linkove delite kao roditelj ili nastavnik, ne iz dečjih zadataka.</p>
      </div>
      <div className="parent-share-stores">
        {storeCards.map((store) => (
          <article className="parent-share-card" key={store.id}>
            <strong>{store.label}</strong>
            <button type="button" className="secondary" onClick={() => void share(store.url, store.label)}>
              Podeli {store.label} link
            </button>
            <a href={store.url} target="_blank" rel="noreferrer">Otvori {store.label} stranicu</a>
          </article>
        ))}
      </div>
      {status && <p className="parent-share-status" role="status">{status}</p>}
    </section>
  );
}
