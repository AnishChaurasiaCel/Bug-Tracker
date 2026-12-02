import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test/renderWithProviders';
import BugsPage from './BugsPage';
import * as bugApi from '../services/bugApi';
import * as projectApi from '../services/projectApi';
import * as userApi from '../services/userApi';

vi.mock('../services/bugApi');
vi.mock('../services/projectApi');
vi.mock('../services/userApi');

describe('BugsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(projectApi.listProjects).mockResolvedValue([]);
    vi.mocked(userApi.listUsers).mockResolvedValue([]);
  });

  it('shows an empty state when there are no bugs', async () => {
    vi.mocked(bugApi.listBugs).mockResolvedValue({
      bugs: [],
      pagination: { page: 1, pageSize: 20, total: 0, totalPages: 1 },
    });

    renderWithProviders(<BugsPage />, { route: '/bugs' });

    expect(await screen.findByText('No bugs yet')).toBeInTheDocument();
  });

  it('opens the create-bug modal when "New bug" is clicked', async () => {
    vi.mocked(bugApi.listBugs).mockResolvedValue({
      bugs: [],
      pagination: { page: 1, pageSize: 20, total: 0, totalPages: 1 },
    });

    renderWithProviders(<BugsPage />, { route: '/bugs' });
    await screen.findByText('No bugs yet');

    await userEvent.click(screen.getByRole('button', { name: 'New bug' }));

    expect(screen.getByRole('heading', { name: 'New bug' })).toBeInTheDocument();
  });

  it('renders bug rows from the API response', async () => {
    vi.mocked(bugApi.listBugs).mockResolvedValue({
      bugs: [
        {
          id: 'bug-1',
          title: 'Login is broken',
          status: 'OPEN',
          severity: 'HIGH',
          priority: 'P2',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          project: { id: 'p1', name: 'Core App' },
          assignee: null,
          reporter: { id: 'u1', name: 'Alice' },
        },
      ],
      pagination: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    renderWithProviders(<BugsPage />, { route: '/bugs' });

    expect(await screen.findByText('Login is broken')).toBeInTheDocument();
    expect(screen.getByText('Core App')).toBeInTheDocument();
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
  });

  it('clears the search filter without affecting other filters when the clear button is clicked', async () => {
    vi.mocked(bugApi.listBugs).mockResolvedValue({
      bugs: [],
      pagination: { page: 1, pageSize: 20, total: 0, totalPages: 1 },
    });

    renderWithProviders(<BugsPage />, { route: '/bugs' });
    await screen.findByText('No bugs yet');

    const searchBox = screen.getByPlaceholderText('Search by title or ID…');
    await userEvent.type(searchBox, 'login');
    await userEvent.keyboard('{Enter}');

    expect(await screen.findByRole('button', { name: 'Clear search' })).toBeInTheDocument();
    expect(bugApi.listBugs).toHaveBeenLastCalledWith(expect.objectContaining({ search: 'login' }));

    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(searchBox).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
    expect(bugApi.listBugs).toHaveBeenLastCalledWith(expect.objectContaining({ search: undefined }));
  });
});
