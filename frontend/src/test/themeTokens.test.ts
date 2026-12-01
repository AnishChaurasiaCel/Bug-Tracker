import { describe, expect, it } from 'vitest';
import css from '../index.css?raw';
import { CHART_THEMES, CHART_TOKEN_VARIABLES, ChartTheme } from '../utils/chartTheme';
import { ResolvedTheme } from '../utils/theme';
import { Rgb, contrastRatio, parseChannels, parseHex } from './contrast';

// Comments sit between declarations, so strip them before splitting on `;`.
const declarations = css.replace(/\/\*[\s\S]*?\*\//g, '');

function readBlock(selector: string): Record<string, string> {
  const pattern = new RegExp(`${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`);
  const match = pattern.exec(declarations);
  if (!match) throw new Error(`No "${selector}" block found in index.css`);

  const tokens: Record<string, string> = {};
  for (const declaration of match[1].split(';')) {
    const [name, ...rest] = declaration.split(':');
    const key = name.trim();
    if (key.startsWith('--')) {
      tokens[key] = rest.join(':').trim();
    }
  }
  return tokens;
}

const THEMES: Record<ResolvedTheme, Record<string, string>> = {
  light: readBlock(':root'),
  dark: readBlock('.dark'),
};

const colorToken = (theme: ResolvedTheme, name: string): Rgb => {
  const raw = THEMES[theme][`--color-${name}`];
  expect(raw, `--color-${name} missing from the ${theme} theme`).toBeDefined();
  const rgb = parseChannels(raw);
  expect(rgb, `--color-${name} is not an "R G B" triplet in the ${theme} theme`).not.toBeNull();
  return rgb as Rgb;
};

const chartToken = (theme: ResolvedTheme, name: string): Rgb => {
  const rgb = parseHex(THEMES[theme][name]);
  expect(rgb, `${name} is not a hex colour in the ${theme} theme`).not.toBeNull();
  return rgb as Rgb;
};

const THEME_NAMES: ResolvedTheme[] = ['light', 'dark'];

describe('theme token contract', () => {
  it('defines the light theme on :root and the dark theme on .dark', () => {
    expect(Object.keys(THEMES.light).length).toBeGreaterThan(0);
    expect(Object.keys(THEMES.dark).length).toBeGreaterThan(0);
  });

  it('defines every token in both themes', () => {
    const lightOnly = Object.keys(THEMES.light).filter((key) => !(key in THEMES.dark));
    const darkOnly = Object.keys(THEMES.dark).filter((key) => !(key in THEMES.light));

    expect(lightOnly, 'tokens missing from the dark theme').toEqual([]);
    expect(darkOnly, 'tokens missing from the light theme').toEqual([]);
  });

  it.each(THEME_NAMES)('stores every --color-* token in the %s theme as RGB channels', (theme) => {
    const invalid = Object.entries(THEMES[theme])
      .filter(([key]) => key.startsWith('--color-'))
      .filter(([, value]) => parseChannels(value) === null)
      .map(([key]) => key);

    expect(invalid).toEqual([]);
  });

  it.each(THEME_NAMES)('sets color-scheme for the %s theme', (theme) => {
    const block = theme === 'light' ? ':root' : '.dark';
    expect(css).toMatch(new RegExp(`${block.replace('.', '\\.')}\\s*\\{[^}]*color-scheme:\\s*${theme}`));
  });
});

describe('chart tokens', () => {
  it.each(THEME_NAMES)('keeps the %s CHART_THEMES values in sync with the CSS variables', (theme) => {
    const entries = Object.entries(CHART_TOKEN_VARIABLES) as [keyof ChartTheme, string][];
    const fromCss = entries.reduce<Record<string, string>>((acc, [key, variable]) => {
      acc[key] = THEMES[theme][variable];
      return acc;
    }, {});

    expect(fromCss).toEqual({ ...CHART_THEMES[theme] });
  });
});

describe('WCAG contrast', () => {
  // [foreground, background, minimum ratio]
  const TEXT_PAIRS: [string, string, number][] = [
    ['fg', 'canvas', 4.5],
    ['fg', 'surface', 4.5],
    ['fg-secondary', 'surface', 4.5],
    ['fg-muted', 'surface', 4.5],
    ['fg-subtle', 'surface', 4.5],
    ['fg-subtle', 'surface-muted', 4.5],
    ['fg-danger', 'surface', 4.5],
    ['fg-success', 'surface', 4.5],
    ['accent-fg', 'accent', 4.5],
    ['danger-fg', 'danger', 4.5],
    ['primary-fg', 'primary', 4.5],
    ['primary-soft-fg', 'primary-soft', 4.5],
    ['badge-critical-fg', 'badge-critical', 4.5],
    ['badge-high-fg', 'badge-high', 4.5],
    ['badge-medium-fg', 'badge-medium', 4.5],
    ['badge-low-fg', 'badge-low', 4.5],
    ['badge-success-fg', 'badge-success', 4.5],
    ['tone-info-fg', 'tone-info', 4.5],
    ['tone-warning-fg', 'tone-warning', 4.5],
    ['tone-success-fg', 'tone-success', 4.5],
    ['tone-danger-fg', 'tone-danger', 4.5],
    ['tone-violet-fg', 'tone-violet', 4.5],
    // KPI card labels sit on the tinted end of each card's gradient.
    ['fg-muted', 'primary-soft', 4.5],
    ['fg-muted', 'tone-info', 4.5],
    ['fg-muted', 'tone-warning', 4.5],
    ['fg-muted', 'tone-success', 4.5],
    ['fg-muted', 'tone-danger', 4.5],
    ['fg-muted', 'tone-violet', 4.5],
    ['toast-success-fg', 'toast-success', 4.5],
    ['toast-error-fg', 'toast-error', 4.5],
    ['sidebar-fg', 'sidebar', 4.5],
    ['sidebar-fg-strong', 'sidebar', 4.5],
    ['sidebar-active-fg', 'sidebar-active', 4.5],
    // Non-text UI affordances only need 3:1.
    ['focus', 'canvas', 3],
    ['focus', 'surface', 3],
    ['primary', 'surface', 3],
  ];

  describe.each(THEME_NAMES)('%s theme', (theme) => {
    it.each(TEXT_PAIRS)('%s on %s meets %s:1', (foreground, background, minimum) => {
      const ratio = contrastRatio(colorToken(theme, foreground), colorToken(theme, background));
      expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(minimum);
    });

    it('keeps chart axis and label text readable on the card surface', () => {
      const surface = colorToken(theme, 'surface');
      expect(contrastRatio(chartToken(theme, '--chart-axis'), surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(chartToken(theme, '--chart-label'), surface)).toBeGreaterThanOrEqual(4.5);
    });

    it('keeps tooltip text readable on the tooltip surface', () => {
      const ratio = contrastRatio(chartToken(theme, '--chart-tooltip-text'), chartToken(theme, '--chart-tooltip-bg'));
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  });
});
