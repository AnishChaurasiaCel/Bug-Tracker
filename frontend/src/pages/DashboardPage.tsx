import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bug as BugIcon, CircleAlert, CircleCheck, Clock, ListChecks, UserRound } from 'lucide-react';
import { fetchDashboardSummary } from '../services/dashboardApi';
import { DashboardSummary, BugSummary } from '../types';
import { getErrorMessage } from '../utils/errors';
import { PRIORITY_LABELS, STATUS_LABELS, getPriorityColors, getStatusColors } from '../utils/bugDisplay';
import { useTheme } from '../context/ThemeContext';
import StatTile from '../components/StatTile';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import DistributionBarChart, { DistributionDatum } from '../components/DistributionBarChart';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function DashboardPage() {
  const { resolvedTheme } = useTheme();
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    setStatus('loading');
    fetchDashboardSummary()
      .then((data) => {
        setSummary(data);
        setStatus('success');
      })
      .catch((err) => {
        setError(getErrorMessage(err));
        setStatus('error');
      });
  }, []);

  if (status === 'loading' || status === 'idle') {
    return <p className="text-sm text-fg-subtle">Loading dashboard…</p>;
  }

  if (status === 'error' || !summary) {
    return (
      <p role="alert" className="text-sm text-fg-danger">
        {error}
      </p>
    );
  }

  if (summary.totalBugs === 0) {
    return (
      <EmptyState
        icon={BugIcon}
        title="No bugs yet"
        description="Once bugs are created, dashboard statistics and charts will appear here."
        action={
          <Link to="/bugs" className="text-sm font-medium text-primary underline hover:text-primary-hover">
            Go to Bugs
          </Link>
        }
      />
    );
  }

  const statusColors = getStatusColors(resolvedTheme);
  const priorityColors = getPriorityColors(resolvedTheme);

  const statusChartData: DistributionDatum[] = summary.statusDistribution.map((d) => ({
    key: d.status,
    label: STATUS_LABELS[d.status],
    count: d.count,
    color: statusColors[d.status],
  }));
  const priorityChartData: DistributionDatum[] = summary.priorityDistribution.map((d) => ({
    key: d.priority,
    label: d.priority,
    count: d.count,
    color: priorityColors[d.priority],
  }));
  // The chart axis shows the short code (P1) while the legend spells it out.
  const priorityLegendItems = summary.priorityDistribution.map((d) => ({
    key: d.priority,
    label: PRIORITY_LABELS[d.priority],
    color: priorityColors[d.priority],
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Total bugs" value={summary.totalBugs} icon={BugIcon} />
        <StatTile label="Open" value={summary.openBugs} icon={ListChecks} />
        <StatTile label="In progress" value={summary.inProgressBugs} icon={Clock} />
        <StatTile label="Resolved" value={summary.resolvedBugs} icon={CircleCheck} />
        <StatTile label="Critical / high priority" value={summary.criticalHighPriorityCount} icon={CircleAlert} />
        <StatTile label="Assigned to me" value={summary.assignedToMeCount} icon={UserRound} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Bug status distribution">
          <DistributionBarChart data={statusChartData} />
          <ChartLegend items={statusChartData} />
        </ChartCard>

        <ChartCard title="Bug priority distribution">
          <DistributionBarChart data={priorityChartData} />
          <ChartLegend items={priorityLegendItems} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RecentBugsCard title="Recently created" bugs={summary.recentlyCreated} />
        <RecentBugsCard title="Recently updated" bugs={summary.recentlyUpdated} />
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-fg">{title}</h2>
      {children}
    </div>
  );
}

function ChartLegend({ items }: { items: { key: string; label: string; color: string }[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
      {items.map((item) => (
        <span key={item.key} className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
          {item.label}
        </span>
      ))}
    </div>
  );
}

function RecentBugsCard({ title, bugs }: { title: string; bugs: BugSummary[] }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-fg">{title}</h2>
      {bugs.length === 0 ? (
        <p className="text-sm text-fg-subtle">Nothing to show yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {bugs.map((bug) => (
            <li key={bug.id} className="flex items-center justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <Link to={`/bugs/${bug.id}`} className="block truncate text-sm font-medium text-fg hover:text-primary hover:underline">
                  {bug.title}
                </Link>
                <span className="text-xs text-fg-subtle">{bug.project.name}</span>
              </div>
              <StatusBadge status={bug.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
