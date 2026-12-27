import { useState } from 'react';

export type ParentShareLanguage = 'sr' | 'en' | 'de' | 'fr';

export const PARENT_SHARE_LINKS = {
  googlePlay: 'https://play.google.com/store/apps/details?id=rs.slovolov.app&utm_source=parent_share&utm_campaign=organic_parent_2026',
  appStore: 'https://apps.apple.com/rs/app/slovolov/id6795110827',
  facebookPage: 'https://www.facebook.com/profile.php?id=61597824927629'
} as const;

export function buildGooglePlayShareLink(language: ParentShareLanguage = 'sr') {
  const url = new URL(PARENT_SHARE_LINKS.googlePlay);
  url.searchParams.set('utm_medium', 'app_share');
  url.searchParams.set('utm_campaign', `organic_parent_2026_${language}`);
  url.searchParams.set('utm_content', 'share_sheet');
  return url.toString();
}

export function buildAppStoreCampaignLink(providerToken?: string) {
  const token = providerToken?.trim();
  if (!token) return PARENT_SHARE_LINKS.appStore;

  const url = new URL(PARENT_SHARE_LINKS.appStore);
  url.searchParams.set('pt', token);
  url.searchParams.set('ct', 'slovolov_parent_share_2026');
  url.searchParams.set('mt', '8');
  return url.toString();
}

const shareCopy: Record<ParentShareLanguage, string> = {
  sr: 'Slovolov je aplikacija na srpskom za vežbanje ćirilice, latinice, pisanja, brojeva, igara, čitanja i priča.',
  en: 'Slovolov is an app in Serbian for practising Cyrillic, Latin letters, writing, numbers, games, reading and stories.',
  de: 'Slovolov ist eine App auf Serbisch zum Üben der kyrillischen und lateinischen Schrift, Schreiben, Zahlen, Spiele, Lesen und Geschichten.',
  fr: 'Slovolov est une application en serbe pour pratiquer les alphabets cyrillique et latin, l’écriture, les nombres, les jeux, la lecture et les histoires.'
};

const shareUiCopy: Record<ParentShareLanguage, {
  heading: string;
  note: string;
  share: (store: string) => string;
  open: (store: string) => string;
  facebookFollow: string;
  ready: (store: string) => string;
  copied: (store: string) => string;
  unavailable: (store: string) => string;
}> = {
  sr: {
    heading: 'Podeli Slovolov',
    note: 'Preporuku i prodavničke linkove delite kao roditelj ili nastavnik, ne iz dečjih zadataka.',
    share: (store) => `Podeli ${store} link`,
    open: (store) => `Otvori ${store} stranicu`,
    facebookFollow: 'Zapratite Slovolov na Facebook-u',
    ready: (store) => `Link za ${store} je spreman za deljenje.`,
    copied: (store) => `Link za ${store} je kopiran.`,
    unavailable: (store) => `Automatsko deljenje nije dostupno. Izaberite ${store} link ispod.`
  },
  en: {
    heading: 'Share Slovolov',
    note: 'Parents and teachers can share recommendations and store links here—not in children’s activities.',
    share: (store) => `Share ${store} link`,
    open: (store) => `Open ${store} page`,
    facebookFollow: 'Follow Slovolov on Facebook',
    ready: (store) => `${store} link is ready to share.`,
    copied: (store) => `${store} link copied.`,
    unavailable: (store) => `Automatic sharing is unavailable. Choose the ${store} link below.`
  },
  de: {
    heading: 'Slovolov teilen',
    note: 'Eltern und Lehrkräfte teilen Empfehlungen und Store-Links hier – nicht in den Aktivitäten für Kinder.',
    share: (store) => `${store}-Link teilen`,
    open: (store) => `${store}-Seite öffnen`,
    facebookFollow: 'Slovolov auf Facebook folgen',
    ready: (store) => `${store}-Link ist zum Teilen bereit.`,
    copied: (store) => `${store}-Link kopiert.`,
    unavailable: (store) => `Automatisches Teilen ist nicht verfügbar. Wähle unten den ${store}-Link.`
  },
  fr: {
    heading: 'Partager Slovolov',
    note: 'Les parents et les enseignants partagent ici les recommandations et les liens des boutiques, pas dans les activités des enfants.',
    share: (store) => `Partager le lien ${store}`,
    open: (store) => `Ouvrir la page ${store}`,
    facebookFollow: 'Suivre Slovolov sur Facebook',
    ready: (store) => `Le lien ${store} est prêt à être partagé.`,
    copied: (store) => `Lien ${store} copié.`,
    unavailable: (store) => `Le partage automatique n’est pas disponible. Choisissez le lien ${store} ci-dessous.`
  }
};

export function ParentShare({
  language = 'sr',
  appStoreProviderToken = import.meta.env.VITE_APP_STORE_PROVIDER_TOKEN
}: {
  language?: ParentShareLanguage;
  appStoreProviderToken?: string;
}) {
  const [status, setStatus] = useState('');
  const uiCopy = shareUiCopy[language];
  const storeCards = [
    { id: 'googlePlay', label: 'Google Play', url: buildGooglePlayShareLink(language) },
    { id: 'appStore', label: 'App Store', url: buildAppStoreCampaignLink(appStoreProviderToken) }
  ] as const;

  const share = async (url: string, storeLabel: string) => {
    setStatus('');
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Slovolov', text: shareCopy[language], url });
        setStatus(uiCopy.ready(storeLabel));
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API nije dostupan.');
      await navigator.clipboard.writeText(url);
      setStatus(uiCopy.copied(storeLabel));
    } catch {
      setStatus(uiCopy.unavailable(storeLabel));
    }
  };

  return (
    <section className="parent-share-section" aria-labelledby="parent-share-heading">
      <div>
        <h2 id="parent-share-heading">{uiCopy.heading}</h2>
        <p>{uiCopy.note}</p>
      </div>
      <div className="parent-share-stores">
        {storeCards.map((store) => (
          <article className="parent-share-card" key={store.id}>
            <strong>{store.label}</strong>
            <button type="button" className="secondary" onClick={() => void share(store.url, store.label)}>
              {uiCopy.share(store.label)}
            </button>
            <a href={store.url} target="_blank" rel="noreferrer">{uiCopy.open(store.label)}</a>
          </article>
        ))}
        <article className="parent-share-card parent-share-facebook">
          <strong>Facebook</strong>
          <a href={PARENT_SHARE_LINKS.facebookPage} target="_blank" rel="noopener noreferrer">
            {uiCopy.facebookFollow}
          </a>
        </article>
      </div>
      {status && <p className="parent-share-status" role="status">{status}</p>}
    </section>
  );
}
