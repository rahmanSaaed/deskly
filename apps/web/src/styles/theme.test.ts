import { afterEach, describe, expect, it } from 'vitest';
import { applyTheme, getSavedTheme, isTheme } from './theme';

describe('theme', () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('defaults to lavender', () => {
    expect(getSavedTheme()).toBe('lavender');
  });

  it('applies the theme to the page and remembers it', () => {
    applyTheme('sage-dark');
    expect(document.documentElement.dataset.theme).toBe('sage-dark');
    expect(getSavedTheme()).toBe('sage-dark');
  });

  it('ignores an unknown saved value', () => {
    localStorage.setItem('deskly-theme', 'neon');
    expect(getSavedTheme()).toBe('lavender');
    expect(isTheme('neon')).toBe(false);
  });
});
