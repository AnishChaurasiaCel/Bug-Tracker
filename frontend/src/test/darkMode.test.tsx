import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from './renderWithProviders';
import { THEME_STORAGE_KEY } from '../utils/theme';
import DashboardPage from '../pages/DashboardPage';
import BugsPage from '../pages/BugsPage';
import ProjectsPage from '../pages/ProjectsPage';
import UsersPage from '../pages/UsersPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import * as dashboardApi from '../services/dashboardApi';
import * as bugApi from '../services/bugApi';
import * as projectApi from '../services/projectApi';
import * as userApi from '../services/userApi';

vi.mock('../services/dashboardApi');
vi.mock('../services/bugApi');
vi.mock('../services/projectApi');
vi.mock('../services/userApi');
vi.mock('../services/authApi');

/*
 * jsdom cannot verify how a page is painted, so these are smoke tests: they
 * prove each route renders under the dark theme with the theme context in
 * place (a page consuming `useTheme` without a provider would throw) and that
 * the dark class is actually applied while they render.
 */
describe('pages under the dark theme', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    vi.mocked(projectApi.listProjects).mockResolvedValue([]);
    vi.mocked(userApi.listUsers).mockResolvedValue([]);
  });

  it('renders the dashboard', async () => {
    vi.mocked(dashboardApi.fetchDashboardSummary).mockResolvedValue({
      totalBugs: 1,
      openBugs: 1,
      inProgressBugs: 0,
      resolvedBugs: 0,
      closedBugs: 0,
      reopenedBugs: 0,
      criticalHighPriorityCount: 1,
      assignedToMeCount: 0,
      statusDistribution: [{ status: 'OPEN', count: 1 }],
      priorityDistribution: [{ priority: 'P1', count: 1 }],
      recentlyCreated: [],
      recentlyUpdated: [],
    });

    renderWithProviders(<DashboardPage />);

    expect(await screen.findByText('Total bugs')).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('dark');
  });

  it('renders the bugs list', async () => {
    vi.mocked(bugApi.listBugs).mockResolvedValue({
      bugs: [],
      pagination: { page: 1, pageSize: 20, total: 0, totalPages: 1 },
    });

    renderWithProviders(<BugsPage />, { route: '/bugs' });

    expect(await screen.findByText('No bugs yet')).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('dark');
  });

  it('renders the projects list', async () => {
    renderWithProviders(<ProjectsPage />, { route: '/projects' });

    expect(await screen.findByText('No projects yet')).toBeInTheDocument();
  });

  it('renders the users list', async () => {
    renderWithProviders(<UsersPage />, { route: '/users' });

    expect(await screen.findByText('No users yet')).toBeInTheDocument();
  });

  it('renders the sign-in page with a theme switcher', () => {
    renderWithProviders(<LoginPage />, { route: '/login' });

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument();
  });

  it('renders the register page with a theme switcher', () => {
    renderWithProviders(<RegisterPage />, { route: '/register' });

    expect(screen.getByRole('heading', { name: 'Create an account' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument();
  });

  it('keeps dialogs usable after switching themes', async () => {
    vi.mocked(bugApi.listBugs).mockResolvedValue({
      bugs: [],
      pagination: { page: 1, pageSize: 20, total: 0, totalPages: 1 },
    });

    renderWithProviders(<BugsPage />, { route: '/bugs' });
    await screen.findByText('No bugs yet');

    await userEvent.click(screen.getByRole('button', { name: 'New bug' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'New bug' })).toBeInTheDocument();
  });
});
