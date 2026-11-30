/** Maps a CSS custom property holding "R G B" channels to a Tailwind color. */
const token = (name) => `rgb(var(${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: token('--color-primary'),
          hover: token('--color-primary-hover'),
          fg: token('--color-primary-fg'),
          soft: token('--color-primary-soft'),
          'soft-fg': token('--color-primary-soft-fg'),
        },
        sidebar: {
          DEFAULT: token('--color-sidebar'),
          muted: token('--color-sidebar-muted'),
          line: token('--color-sidebar-line'),
          fg: token('--color-sidebar-fg'),
          'fg-strong': token('--color-sidebar-fg-strong'),
          active: token('--color-sidebar-active'),
          'active-fg': token('--color-sidebar-active-fg'),
        },
        canvas: token('--color-canvas'),
        surface: {
          DEFAULT: token('--color-surface'),
          muted: token('--color-surface-muted'),
          hover: token('--color-surface-hover'),
        },
        line: {
          DEFAULT: token('--color-line'),
          strong: token('--color-line-strong'),
        },
        fg: {
          DEFAULT: token('--color-fg'),
          secondary: token('--color-fg-secondary'),
          muted: token('--color-fg-muted'),
          subtle: token('--color-fg-subtle'),
          inverted: token('--color-fg-inverted'),
          danger: token('--color-fg-danger'),
          success: token('--color-fg-success'),
        },
        accent: {
          DEFAULT: token('--color-accent'),
          hover: token('--color-accent-hover'),
          fg: token('--color-accent-fg'),
        },
        danger: {
          DEFAULT: token('--color-danger'),
          hover: token('--color-danger-hover'),
          fg: token('--color-danger-fg'),
          surface: token('--color-danger-surface'),
        },
        badge: {
          critical: {
            DEFAULT: token('--color-badge-critical'),
            fg: token('--color-badge-critical-fg'),
            line: token('--color-badge-critical-line'),
          },
          high: {
            DEFAULT: token('--color-badge-high'),
            fg: token('--color-badge-high-fg'),
            line: token('--color-badge-high-line'),
          },
          medium: {
            DEFAULT: token('--color-badge-medium'),
            fg: token('--color-badge-medium-fg'),
            line: token('--color-badge-medium-line'),
          },
          low: {
            DEFAULT: token('--color-badge-low'),
            fg: token('--color-badge-low-fg'),
            line: token('--color-badge-low-line'),
          },
          success: {
            DEFAULT: token('--color-badge-success'),
            fg: token('--color-badge-success-fg'),
            line: token('--color-badge-success-line'),
          },
        },
        toast: {
          success: {
            DEFAULT: token('--color-toast-success'),
            fg: token('--color-toast-success-fg'),
            line: token('--color-toast-success-line'),
          },
          error: {
            DEFAULT: token('--color-toast-error'),
            fg: token('--color-toast-error-fg'),
            line: token('--color-toast-error-line'),
          },
        },
        focus: token('--color-focus'),
        overlay: token('--color-overlay'),
      },
    },
  },
  plugins: [],
};
