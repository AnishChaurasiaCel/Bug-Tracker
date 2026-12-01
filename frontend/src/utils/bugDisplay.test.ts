import { describe, expect, it } from 'vitest';
import { PRIORITY_COLORS, STATUS_COLORS, getPriorityColors, getStatusColors } from './bugDisplay';
import { ResolvedTheme } from './theme';
import { Rgb, contrastRatio, parseHex, relativeLuminance } from '../test/contrast';

const THEMES: ResolvedTheme[] = ['light', 'dark'];
// Mirrors --color-surface in src/index.css (the card background the charts sit on).
const SURFACES: Record<ResolvedTheme, Rgb> = { light: [255, 255, 255], dark: [15, 23, 42] };

const hex = (value: string): Rgb => {
  const rgb = parseHex(value);
  expect(rgb, `${value} is not a 6-digit hex colour`).not.toBeNull();
  return rgb as Rgb;
};

describe('status palette', () => {
  it.each(THEMES)('exposes the %s palette through getStatusColors', (theme) => {
    expect(getStatusColors(theme)).toBe(STATUS_COLORS[theme]);
  });

  it.each(THEMES)('defines a distinct colour per status in the %s theme', (theme) => {
    const colors = Object.values(STATUS_COLORS[theme]);
    expect(colors).toHaveLength(5);
    expect(new Set(colors).size).toBe(5);
  });

  it.each(THEMES)('keeps every %s status swatch visible against its own surface', (theme) => {
    for (const [status, color] of Object.entries(STATUS_COLORS[theme])) {
      const ratio = contrastRatio(hex(color), SURFACES[theme]);
      expect(ratio, `${status} in the ${theme} theme`).toBeGreaterThanOrEqual(2.5);
    }
  });
});

describe('priority palette', () => {
  it.each(THEMES)('exposes the %s palette through getPriorityColors', (theme) => {
    expect(getPriorityColors(theme)).toBe(PRIORITY_COLORS[theme]);
  });

  it.each(THEMES)('defines a distinct colour per priority in the %s theme', (theme) => {
    const colors = Object.values(PRIORITY_COLORS[theme]);
    expect(colors).toHaveLength(4);
    expect(new Set(colors).size).toBe(4);
  });

  it('darkens monotonically towards P1 on a light surface', () => {
    const { P4, P3, P2, P1 } = PRIORITY_COLORS.light;
    const luminance = [P4, P3, P2, P1].map((color) => relativeLuminance(hex(color)));

    for (let i = 1; i < luminance.length; i += 1) {
      expect(luminance[i]).toBeLessThan(luminance[i - 1]);
    }
  });

  it('lightens monotonically towards P1 on a dark surface, keeping P1 the most salient', () => {
    const { P4, P3, P2, P1 } = PRIORITY_COLORS.dark;
    const luminance = [P4, P3, P2, P1].map((color) => relativeLuminance(hex(color)));

    for (let i = 1; i < luminance.length; i += 1) {
      expect(luminance[i]).toBeGreaterThan(luminance[i - 1]);
    }
  });

  it.each(THEMES)('keeps the most urgent %s priority clearly visible on its surface', (theme) => {
    expect(contrastRatio(hex(PRIORITY_COLORS[theme].P1), SURFACES[theme])).toBeGreaterThanOrEqual(3);
  });

  it.each(THEMES)('keeps every %s priority bar at 3:1 against its surface (WCAG 1.4.11)', (theme) => {
    for (const [priority, color] of Object.entries(PRIORITY_COLORS[theme])) {
      const ratio = contrastRatio(hex(color), SURFACES[theme]);
      expect(ratio, `${priority} in the ${theme} theme`).toBeGreaterThanOrEqual(3);
    }
  });
});
