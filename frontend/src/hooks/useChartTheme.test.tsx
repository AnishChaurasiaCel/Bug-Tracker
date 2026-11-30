import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { ReactNode } from 'react';
import { useChartTheme } from './useChartTheme';
import { ThemeProvider } from '../context/ThemeContext';
import { CHART_THEMES } from '../utils/chartTheme';
import { THEME_STORAGE_KEY } from '../utils/theme';

const wrapper = ({ children }: { children: ReactNode }) => <ThemeProvider>{children}</ThemeProvider>;

describe('useChartTheme', () => {
  it('returns the light chart palette by default', () => {
    const { result } = renderHook(() => useChartTheme(), { wrapper });

    expect(result.current).toEqual(CHART_THEMES.light);
  });

  it('returns the dark chart palette when the dark theme is active', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    const { result } = renderHook(() => useChartTheme(), { wrapper });

    expect(result.current).toEqual(CHART_THEMES.dark);
  });

  it('gives the two themes different grid, cursor and tooltip colours', () => {
    expect(CHART_THEMES.light.grid).not.toBe(CHART_THEMES.dark.grid);
    expect(CHART_THEMES.light.cursor).not.toBe(CHART_THEMES.dark.cursor);
    expect(CHART_THEMES.light.tooltipBg).not.toBe(CHART_THEMES.dark.tooltipBg);
  });
});
