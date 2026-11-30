import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test/renderWithProviders';
import ThemeSwitcher from './ThemeSwitcher';
import { THEME_STORAGE_KEY } from '../utils/theme';

describe('ThemeSwitcher', () => {
  it('exposes a labelled group with one option per theme', () => {
    renderWithProviders(<ThemeSwitcher />);

    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Light' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dark' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'System' })).toBeInTheDocument();
  });

  it('marks the active preference as pressed', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    renderWithProviders(<ThemeSwitcher />);

    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Light' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'System' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('defaults to System when nothing is stored', () => {
    renderWithProviders(<ThemeSwitcher />);

    expect(screen.getByRole('button', { name: 'System' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('switches the theme and persists the choice when an option is clicked', async () => {
    renderWithProviders(<ThemeSwitcher />);

    await userEvent.click(screen.getByRole('button', { name: 'Dark' }));

    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Light' }));

    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('is reachable with the keyboard', async () => {
    renderWithProviders(<ThemeSwitcher />);

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Light' })).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });
});
