import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('shows the API as up when the health check passes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        json: () =>
          Promise.resolve({ status: 'ok', service: 'deskly-api', time: new Date().toISOString() }),
      }),
    );
    render(<App />);
    expect(await screen.findByText('API up')).toBeInTheDocument();
  });

  it('shows the API as down when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    render(<App />);
    expect(await screen.findByText('API down')).toBeInTheDocument();
  });

  it('switches the theme', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Sage dark' }));
    expect(document.documentElement.dataset.theme).toBe('sage-dark');
    expect(screen.getByRole('button', { name: 'Sage dark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await screen.findByText('API down');
  });
});
