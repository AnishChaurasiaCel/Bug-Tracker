import { useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';
import { ChartTheme, resolveChartTheme } from '../utils/chartTheme';

/** Chart colours for the active theme; recomputed whenever the theme changes. */
export function useChartTheme(): ChartTheme {
  const { resolvedTheme } = useTheme();
  return useMemo(() => resolveChartTheme(resolvedTheme), [resolvedTheme]);
}
