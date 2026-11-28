import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ParentShare, PARENT_SHARE_LINKS } from './ParentShare';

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
  it('šalje odgovarajući Google Play link kroz sistemski share sheet', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    render(<ParentShare language="de" />);

    fireEvent.click(screen.getByRole('button', { name: 'Podeli Google Play link' }));

    await waitFor(() => expect(share).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Slovolov',
      text: expect.stringContaining('App auf Serbisch'),
      url: PARENT_SHARE_LINKS.googlePlay
    })));
    expect(screen.getByRole('status')).toHaveTextContent('spreman za deljenje');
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
