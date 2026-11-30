import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_THEME_PREFERENCE,
  THEME_STORAGE_KEY,
  applyTheme,
  isThemePreference,
  prefersDarkScheme,
  readStoredPreference,
  resolveTheme,
  storePreference,
  watchSystemTheme,
} from './theme';
import { setSystemPrefersDark } from '../test/matchMedia';

describe('isThemePreference', () => {
  it.each(['light', 'dark', 'system'])('accepts %s', (value) => {
    expect(isThemePreference(value)).toBe(true);
  });

  const invalidValues: unknown[] = [null, undefined, '', 'blue', 'LIGHT', 0, {}];
  it.each(invalidValues)('rejects %s', (value) => {
    expect(isThemePreference(value)).toBe(false);
  });
});

describe('readStoredPreference', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to "system" when nothing is stored', () => {
    expect(readStoredPreference()).toBe('system');
    expect(DEFAULT_THEME_PREFERENCE).toBe('system');
  });

  it('returns the stored preference', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(readStoredPreference()).toBe('dark');
  });

  it('falls back to the default for a corrupt stored value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, '{"theme":"dark"}');
    expect(readStoredPreference()).toBe('system');
  });

  it('falls back to the default when storage throws', () => {
    const spy = vi.spyOn(globalThis.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('storage disabled');
    });

    expect(readStoredPreference()).toBe('system');
    spy.mockRestore();
  });
});

describe('storePreference', () => {
  it('writes the preference under the shared key', () => {
    storePreference('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('does not throw when storage is unavailable', () => {
    const spy = vi.spyOn(globalThis.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('storage disabled');
    });

    expect(() => storePreference('dark')).not.toThrow();
    spy.mockRestore();
  });
});

describe('resolveTheme', () => {
  it.each([
    ['light', false, 'light'],
    ['light', true, 'light'],
    ['dark', false, 'dark'],
    ['dark', true, 'dark'],
    ['system', false, 'light'],
    ['system', true, 'dark'],
  ] as const)('resolves %s with systemPrefersDark=%s to %s', (preference, systemDark, expected) => {
    expect(resolveTheme(preference, systemDark)).toBe(expected);
  });
});

describe('prefersDarkScheme', () => {
  it('reflects the OS colour scheme', () => {
    expect(prefersDarkScheme()).toBe(false);
    setSystemPrefersDark(true);
    expect(prefersDarkScheme()).toBe(true);
  });
});

describe('applyTheme', () => {
  it('adds the dark class and sets color-scheme for the dark theme', () => {
    const root = document.createElement('html');
    applyTheme('dark', root);

    expect(root.classList.contains('dark')).toBe(true);
    expect(root.style.colorScheme).toBe('dark');
  });

  it('removes the dark class for the light theme', () => {
    const root = document.createElement('html');
    root.classList.add('dark');
    applyTheme('light', root);

    expect(root.classList.contains('dark')).toBe(false);
    expect(root.style.colorScheme).toBe('light');
  });
});

describe('watchSystemTheme', () => {
  it('notifies the subscriber when the OS colour scheme changes', () => {
    const onChange = vi.fn();
    const unsubscribe = watchSystemTheme(onChange);

    setSystemPrefersDark(true);
    expect(onChange).toHaveBeenCalledWith(true);

    setSystemPrefersDark(false);
    expect(onChange).toHaveBeenLastCalledWith(false);

    unsubscribe();
  });

  it('stops notifying after unsubscribing', () => {
    const onChange = vi.fn();
    watchSystemTheme(onChange)();

    setSystemPrefersDark(true);
    expect(onChange).not.toHaveBeenCalled();
  });
});
