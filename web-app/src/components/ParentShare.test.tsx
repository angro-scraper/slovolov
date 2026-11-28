import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildGooglePlayShareLink, ParentShare, PARENT_SHARE_LINKS } from './ParentShare';

const originalShare = Object.getOwnPropertyDescriptor(navigator, 'share');
const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

function restoreNavigatorProperty(name: 'share' | 'clipboard', descriptor?: PropertyDescriptor) {
  if (descriptor) Object.defineProperty(navigator, name, descriptor);
  else Reflect.deleteProperty(navigator, name);
}

afterEach(() => {
  cleanup();
  restoreNavigatorProperty('share', originalShare);
  restoreNavigatorProperty('clipboard', originalClipboard);
});

describe('roditeljsko deljenje aplikacije', () => {
  it.each([
    ['sr', 'organic_parent_2026_sr'],
    ['en', 'organic_parent_2026_en'],
    ['de', 'organic_parent_2026_de'],
    ['fr', 'organic_parent_2026_fr']
  ] as const)('razdvaja Play referral kampanju po jeziku roditelja (%s)', (language, campaign) => {
    const url = new URL(buildGooglePlayShareLink(language));

    expect(url.origin + url.pathname).toBe('https://play.google.com/store/apps/details');
    expect(url.searchParams.get('id')).toBe('rs.slovolov.app');
    expect(url.searchParams.get('utm_source')).toBe('parent_share');
    expect(url.searchParams.get('utm_campaign')).toBe(campaign);
  });

  it('šalje odgovarajući Google Play link kroz sistemski share sheet', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    render(<ParentShare language="de" />);

    fireEvent.click(screen.getByRole('button', { name: 'Google Play-Link teilen' }));

    await waitFor(() => expect(share).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Slovolov',
      text: expect.stringContaining('App auf Serbisch'),
      url: buildGooglePlayShareLink('de')
    })));
    expect(screen.getByRole('status')).toHaveTextContent('Google Play-Link ist zum Teilen bereit.');
  });

  it.each([
    ['en', 'Share Slovolov', 'Share Google Play link', 'Parents and teachers'],
    ['de', 'Slovolov teilen', 'Google Play-Link teilen', 'Eltern und Lehrkräfte'],
    ['fr', 'Partager Slovolov', 'Partager le lien Google Play', 'Les parents et les enseignants']
  ] as const)('lokalizuje roditeljski share blok na %s jeziku', (language, heading, button, note) => {
    render(<ParentShare language={language} />);

    expect(screen.getByRole('heading', { name: heading })).toBeVisible();
    expect(screen.getByRole('button', { name: button })).toBeVisible();
    expect(screen.getByText(new RegExp(note))).toBeVisible();
  });

  it('kopira link ako sistemsko deljenje nije dostupno', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<ParentShare />);

    fireEvent.click(screen.getByRole('button', { name: 'Podeli App Store link' }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(PARENT_SHARE_LINKS.appStore));
    expect(screen.getByRole('status')).toHaveTextContent('kopiran');
  });
});
