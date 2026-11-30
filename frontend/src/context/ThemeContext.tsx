import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState, ReactNode } from 'react';
import {
  DEFAULT_THEME_PREFERENCE,
  ResolvedTheme,
  THEME_STORAGE_KEY,
  ThemePreference,
  applyTheme,
  isThemePreference,
  prefersDarkScheme,
  readStoredPreference,
  resolveTheme,
  storePreference,
  watchSystemTheme,
} from '../utils/theme';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Initialised synchronously so the very first render already knows the theme.
  const [preference, setPreferenceState] = useState<ThemePreference>(() => readStoredPreference());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => prefersDarkScheme());

  const resolvedTheme = resolveTheme(preference, systemPrefersDark);

  // Layout effect so the class lands on <html> before the browser paints.
  useLayoutEffect(() => {
    applyTheme(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => watchSystemTheme(setSystemPrefersDark), []);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== THEME_STORAGE_KEY) return;
      setPreferenceState(isThemePreference(event.newValue) ? event.newValue : DEFAULT_THEME_PREFERENCE);
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    storePreference(next);
  }, []);

  return <ThemeContext.Provider value={{ preference, resolvedTheme, setPreference }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
