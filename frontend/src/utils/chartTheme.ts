import { ResolvedTheme } from './theme';

export interface ChartTheme {
  grid: string;
  axis: string;
  axisLine: string;
  cursor: string;
  label: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
}

/** CSS custom property backing each chart token. */
export const CHART_TOKEN_VARIABLES: Record<keyof ChartTheme, string> = {
  grid: '--chart-grid',
  axis: '--chart-axis',
  axisLine: '--chart-axis-line',
  cursor: '--chart-cursor',
  label: '--chart-label',
  tooltipBg: '--chart-tooltip-bg',
  tooltipBorder: '--chart-tooltip-border',
  tooltipText: '--chart-tooltip-text',
};

/*
 * Recharts receives these as SVG presentation attributes, where `var(--…)` is
 * not reliably supported, so concrete values are needed. These mirror the
 * `--chart-*` tokens in src/index.css (a test asserts the two stay in sync) and
 * act as the fallback when the stylesheet is not applied (e.g. jsdom).
 */
export const CHART_THEMES: Record<ResolvedTheme, ChartTheme> = {
  light: {
    grid: '#edf1f6',
    axis: '#64748b',
    axisLine: '#e2e8f0',
    cursor: '#f1f5f9',
    label: '#334155',
    tooltipBg: '#ffffff',
    tooltipBorder: '#e2e8f0',
    tooltipText: '#0f172a',
  },
  dark: {
    grid: '#1e293b',
    axis: '#94a3b8',
    axisLine: '#334155',
    cursor: '#1a2438',
    label: '#cbd5e1',
    tooltipBg: '#1e293b',
    tooltipBorder: '#334155',
    tooltipText: '#f1f5f9',
  },
};

/** Resolves chart colours from the live stylesheet, falling back to CHART_THEMES. */
export function resolveChartTheme(theme: ResolvedTheme, root?: HTMLElement): ChartTheme {
  const fallback = CHART_THEMES[theme];
  const element = root ?? (typeof document === 'undefined' ? undefined : document.documentElement);
  if (!element || typeof window === 'undefined' || typeof window.getComputedStyle !== 'function') {
    return fallback;
  }

  const styles = window.getComputedStyle(element);
  const entries = Object.entries(CHART_TOKEN_VARIABLES) as [keyof ChartTheme, string][];

  return entries.reduce<ChartTheme>((acc, [key, variable]) => {
    const value = styles.getPropertyValue(variable).trim();
    return value ? { ...acc, [key]: value } : acc;
  }, fallback);
}
