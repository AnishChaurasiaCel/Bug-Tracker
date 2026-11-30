import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test/renderWithProviders';
import DashboardPage from './DashboardPage';
import * as dashboardApi from '../services/dashboardApi';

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
  });
});
