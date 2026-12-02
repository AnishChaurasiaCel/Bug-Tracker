import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '../test/renderWithProviders';
import DashboardPage from './DashboardPage';
import * as dashboardApi from '../services/dashboardApi';
import { BugSummary } from '../types';

vi.mock('../services/dashboardApi');

describe('DashboardPage', () => {
  it('shows an empty state when there are no bugs', async () => {
    vi.mocked(dashboardApi.fetchDashboardSummary).mockResolvedValue({
      totalBugs: 0,
      openBugs: 0,
      inProgressBugs: 0,
      resolvedBugs: 0,
      closedBugs: 0,
      reopenedBugs: 0,
      criticalHighPriorityCount: 0,
      assignedToMeCount: 0,
      statusDistribution: [],
      priorityDistribution: [],
      recentlyCreated: [],
      recentlyUpdated: [],
    });

    renderWithProviders(<DashboardPage />);

    expect(await screen.findByText('No bugs yet')).toBeInTheDocument();
  });

  it('renders stat tiles with real counts when bugs exist', async () => {
    vi.mocked(dashboardApi.fetchDashboardSummary).mockResolvedValue({
      totalBugs: 5,
      openBugs: 2,
      inProgressBugs: 1,
      resolvedBugs: 2,
      closedBugs: 0,
      reopenedBugs: 0,
      criticalHighPriorityCount: 3,
      assignedToMeCount: 1,
      statusDistribution: [
        { status: 'OPEN', count: 2 },
        { status: 'IN_PROGRESS', count: 1 },
        { status: 'RESOLVED', count: 2 },
        { status: 'CLOSED', count: 0 },
        { status: 'REOPENED', count: 0 },
      ],
      priorityDistribution: [
        { priority: 'P1', count: 1 },
        { priority: 'P2', count: 2 },
        { priority: 'P3', count: 1 },
        { priority: 'P4', count: 1 },
      ],
      recentlyCreated: [],
      recentlyUpdated: [],
    });

    renderWithProviders(<DashboardPage />);

    expect(await screen.findByText('Total bugs')).toBeInTheDocument();
    expect(screen.getByText('Assigned to me')).toBeInTheDocument();
    expect(screen.getAllByText('5').length).toBeGreaterThan(0);
    // Open (2) and Resolved (2) are each 40% of the 5 total.
    expect(screen.getAllByText('40% of all bugs')).toHaveLength(2);
    expect(screen.getByText('20% of all bugs')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /^Bug priority distribution:/ })).toHaveAttribute(
      'aria-label',
      'Bug priority distribution: P1 - Critical 1 (20%), P2 - High 2 (40%), P3 - Medium 1 (20%), P4 - Low 1 (20%)',
    );
  });

  it('renders recent bugs as links to their detail page with a status pill', async () => {
    const bug: BugSummary = {
      id: 'bug-1',
      title: 'Login button unresponsive',
      status: 'IN_PROGRESS',
      severity: 'HIGH',
      priority: 'P2',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      project: { id: 'p1', name: 'Web App' },
      assignee: null,
      reporter: { id: 'u1', name: 'Ada' },
    };
    vi.mocked(dashboardApi.fetchDashboardSummary).mockResolvedValue({
      totalBugs: 1,
      openBugs: 0,
      inProgressBugs: 1,
      resolvedBugs: 0,
      closedBugs: 0,
      reopenedBugs: 0,
      criticalHighPriorityCount: 1,
      assignedToMeCount: 0,
      statusDistribution: [{ status: 'IN_PROGRESS', count: 1 }],
      priorityDistribution: [{ priority: 'P2', count: 1 }],
      recentlyCreated: [bug],
      recentlyUpdated: [],
    });

    renderWithProviders(<DashboardPage />);

    const link = await screen.findByRole('link', { name: /Login button unresponsive/ });
    expect(link).toHaveAttribute('href', '/bugs/bug-1');
    expect(within(link).getByText('In Progress')).toHaveClass('rounded-full');
    expect(within(link).getByText('Web App')).toBeInTheDocument();
    expect(screen.getByText('Nothing to show yet.')).toBeInTheDocument();
  });

  it('surfaces load failures in an alert', async () => {
    vi.mocked(dashboardApi.fetchDashboardSummary).mockRejectedValue(new Error('Network down'));

    renderWithProviders(<DashboardPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Network down');
  });
});
