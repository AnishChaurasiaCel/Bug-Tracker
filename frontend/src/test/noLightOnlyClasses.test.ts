import { describe, expect, it } from 'vitest';

// Vite inlines every component source so the audit needs no filesystem access.
const sources = import.meta.glob('../{components,pages,layouts,context}/**/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
});

/*
 * Theming is centralised in the tokens defined in src/index.css. A raw Tailwind
 * palette class (e.g. `bg-white`, `text-gray-600`) bypasses them and would stay
 * light in dark mode, so the UI must not contain any.
 */
const LIGHT_ONLY_CLASS =
  /\b(?:bg|text|border|divide|ring|from|via|to|placeholder|fill|stroke|accent|caret|outline|decoration|shadow)-(?:white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\d{2,3})?\b/g;

describe('theme token audit', () => {
  const entries = Object.entries(sources).filter(([path]) => !path.includes('.test.'));

  it('covers every component, page, layout and context source', () => {
    expect(entries.length).toBeGreaterThan(15);
  });

  it.each(entries)('%s uses semantic colour tokens only', (_path, source) => {
    expect(typeof source).toBe('string');
    const matches = String(source).match(LIGHT_ONLY_CLASS) ?? [];
    expect([...new Set(matches)]).toEqual([]);
  });
});
