import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';
import { setSystemPrefersDark } from '../test/matchMedia';
import { THEME_STORAGE_KEY, ThemePreference } from '../utils/theme';

function ThemeProbe() {
  const { preference, resolvedTheme, setPreference } = useTheme();
  return (
    <div>
      <span data-testid="preference">{preference}</span>
      <span data-testid="resolved">{resolvedTheme}</span>
      {(['light', 'dark', 'system'] as ThemePreference[]).map((value) => (
        <button key={value} type="button" onClick={() => setPreference(value)}>
          set {value}
        </button>
      ))}
    </div>
  );
}

function renderProbe() {
  return render(
    <ThemeProvider>
      <ThemeProbe />
    </ThemeProvider>,
  );
}

const isDark = () => document.documentElement.classList.contains('dark');

describe('ThemeProvider', () => {
  it('defaults to the system preference and resolves to light on a light OS', () => {
    renderProbe();

    expect(screen.getByTestId('preference')).toHaveTextContent('system');
    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
    expect(isDark()).toBe(false);
  });

  it('resolves the system preference to dark on a dark OS', () => {
    setSystemPrefersDark(true);
    renderProbe();

    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    expect(isDark()).toBe(true);
  });

  it('applies the stored preference on the very first render', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    renderProbe();

    expect(isDark()).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('lets an explicit preference win over the OS setting', () => {
    setSystemPrefersDark(true);
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    renderProbe();

    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
    expect(isDark()).toBe(false);
  });

  it('persists and applies a newly selected preference', async () => {
    renderProbe();

    await userEvent.click(screen.getByRole('button', { name: 'set dark' }));

    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    expect(isDark()).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('follows live OS changes while the preference is "system"', () => {
    renderProbe();
    expect(isDark()).toBe(false);

    act(() => setSystemPrefersDark(true));
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    expect(isDark()).toBe(true);

    act(() => setSystemPrefersDark(false));
    expect(isDark()).toBe(false);
  });

  it('ignores OS changes once an explicit preference is chosen', async () => {
    renderProbe();
    await userEvent.click(screen.getByRole('button', { name: 'set light' }));

    act(() => setSystemPrefersDark(true));

    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
    expect(isDark()).toBe(false);
  });

  it('falls back to the default when the stored value is corrupt', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'neon');
    renderProbe();

    expect(screen.getByTestId('preference')).toHaveTextContent('system');
  });

  it('syncs the preference across tabs via the storage event', () => {
    renderProbe();

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'dark' }));
    });

    expect(screen.getByTestId('preference')).toHaveTextContent('dark');
    expect(isDark()).toBe(true);
  });

  it('ignores storage events for unrelated keys', () => {
    renderProbe();

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'bug_tracker_token', newValue: 'abc' }));
    });

    expect(screen.getByTestId('preference')).toHaveTextContent('system');
  });

  it('stops following the OS after unmounting', () => {
    const { unmount } = renderProbe();
    unmount();

    expect(() => setSystemPrefersDark(true)).not.toThrow();
  });

  it('throws when useTheme is used outside a provider', () => {
    expect(() => render(<ThemeProbe />)).toThrow('useTheme must be used within a ThemeProvider');
  });
});
