import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { useProgressStore } from './store/progress';

describe('roditeljska kapija za deljenje prodavničkih linkova', () => {
  beforeEach(() => useProgressStore.getState().reset());
  afterEach(() => cleanup());

  it('ne prikazuje preporuke u dečjem delu, a prikazuje ih tek posle roditeljske provere', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Подешавања' }));

    expect(screen.queryByRole('heading', { name: 'Podeli Slovolov' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Zapratite Slovolov na Facebook-u' })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Колико је 4 + 3?'), { target: { value: '6' } });
    fireEvent.click(screen.getByRole('button', { name: 'Отвори родитељски део' }));
    expect(screen.queryByRole('heading', { name: 'Podeli Slovolov' })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Колико је 4 + 3?'), { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: 'Отвори родитељски део' }));
    expect(screen.getByRole('heading', { name: 'Podeli Slovolov' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Otvori Google Play stranicu' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'Zapratite Slovolov na Facebook-u' })).toHaveAttribute(
      'href',
      'https://www.facebook.com/profile.php?id=61597824927629',
    );
  });
});
