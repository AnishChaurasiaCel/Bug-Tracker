import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test/renderWithProviders';
import StatusBadge from './StatusBadge';
import { STATUS_COLORS } from '../utils/bugDisplay';
import { THEME_STORAGE_KEY } from '../utils/theme';

describe('StatusBadge', () => {
  it('renders the human-readable label for each status', () => {
    renderWithProviders(<StatusBadge status="IN_PROGRESS" />);
    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });

  it('renders Reopened for the REOPENED status', () => {
    renderWithProviders(<StatusBadge status="REOPENED" />);
    expect(screen.getByText('Reopened')).toBeInTheDocument();
  });

  it('uses the light-theme status colour by default', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const { container } = renderWithProviders(<StatusBadge status="OPEN" />);

    const dot = container.querySelector('span[aria-hidden="true"]');
    expect(dot).toHaveStyle({ backgroundColor: STATUS_COLORS.light.OPEN });
  });

  it('renders a tinted pill with the status dot in the pill variant', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const { container } = renderWithProviders(<StatusBadge status="RESOLVED" variant="pill" />);

    const pill = screen.getByText('Resolved');
    expect(pill).toHaveClass('rounded-full', 'bg-tone-success', 'text-tone-success-fg');
    const dot = container.querySelector('span[aria-hidden="true"]');
    expect(dot).toHaveStyle({ backgroundColor: STATUS_COLORS.light.RESOLVED });
  });

  it('uses the dark-theme status colour when the dark theme is active', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    const { container } = renderWithProviders(<StatusBadge status="OPEN" />);

    const dot = container.querySelector('span[aria-hidden="true"]');
    expect(dot).toHaveStyle({ backgroundColor: STATUS_COLORS.dark.OPEN });
  });
});
