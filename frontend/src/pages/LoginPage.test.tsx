import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test/renderWithProviders';
import LoginPage from './LoginPage';
import * as authApi from '../services/authApi';

vi.mock('../services/authApi');

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('submits the typed credentials to loginUser', async () => {
    vi.mocked(authApi.loginUser).mockResolvedValue({
      user: { id: '1', email: 'a@example.com', name: 'Alice', isActive: true, createdAt: '', updatedAt: '' },
      token: 'abc',
    });

    renderWithProviders(<LoginPage />, { route: '/login' });

    await userEvent.type(screen.getByLabelText('Email'), 'a@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() =>
      expect(authApi.loginUser).toHaveBeenCalledWith({ email: 'a@example.com', password: 'password123' }),
    );
  });

  it('shows an alert with the server error message on failed login', async () => {
    vi.mocked(authApi.loginUser).mockRejectedValue({
      isAxiosError: true,
      response: { data: { error: { message: 'Invalid email or password' } } },
    });

    renderWithProviders(<LoginPage />, { route: '/login' });

    await userEvent.type(screen.getByLabelText('Email'), 'a@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
});
