import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { DARK_MEDIA_QUERY, THEME_STORAGE_KEY } from '../utils/theme';

describe('pre-paint theme bootstrap', () => {
  it('runs before the application bundle so there is no flash of the wrong theme', () => {
    const bootIndex = html.indexOf('bug_tracker_theme');
    const bundleIndex = html.indexOf('/src/main.tsx');

    expect(bootIndex).toBeGreaterThan(-1);
    expect(bundleIndex).toBeGreaterThan(bootIndex);
  });

  it('reads the same storage key the app writes', () => {
    expect(html).toContain(THEME_STORAGE_KEY);
  });

  it('falls back to the OS colour scheme', () => {
    expect(html).toContain(DARK_MEDIA_QUERY);
  });

  it('applies both the dark class and color-scheme', () => {
    expect(html).toContain("classList.toggle('dark'");
    expect(html).toContain('style.colorScheme');
  });

  it('is wrapped in a try/catch so blocked storage cannot break the page', () => {
    expect(html).toMatch(/try\s*\{[\s\S]*bug_tracker_theme[\s\S]*\}\s*catch/);
  });

  it('declares support for both colour schemes to the browser', () => {
    expect(html).toContain('<meta name="color-scheme" content="light dark" />');
  });
});
