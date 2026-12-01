import { ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bug as BugIcon,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock,
  ListChecks,
  UserRound,
} from 'lucide-react';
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
    count: d.count,
    color: priorityColors[d.priority],
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">Workspace overview</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-fg">Dashboard</h1>
          <p className="mt-1 text-sm text-fg-muted">A quick read on bug health across every project.</p>
        </div>
        <Link
          to="/bugs"
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-fg-muted shadow-sm transition-colors hover:border-line-strong hover:bg-surface-hover hover:text-fg"
        >
          View all bugs
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6 xl:gap-4">
        <StatTile label="Total bugs" value={summary.totalBugs} icon={BugIcon} tone="indigo" />
        <StatTile label="Open" value={summary.openBugs} icon={ListChecks} tone="blue" />
        <StatTile label="In progress" value={summary.inProgressBugs} icon={Clock} tone="amber" />
        <StatTile label="Resolved" value={summary.resolvedBugs} icon={CircleCheck} tone="emerald" />
        <StatTile
          label="Critical / high priority"
          value={summary.criticalHighPriorityCount}
          icon={CircleAlert}
          tone="rose"
        />
        <StatTile label="Assigned to me" value={summary.assignedToMeCount} icon={UserRound} tone="violet" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title="Bug status distribution"
          description="Where bugs currently sit in the workflow."
          total={summary.totalBugs}
        >
          <DistributionBarChart data={statusChartData} />
          <ChartLegend items={statusChartData} />
        </ChartCard>

        <ChartCard
          title="Bug priority distribution"
          description="How much urgent work is in the queue."
          total={summary.totalBugs}
        >
          <DistributionBarChart data={priorityChartData} />
          <ChartLegend items={priorityLegendItems} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RecentBugsCard
          title="Recently created"
          description="Newest bugs added to the workspace."
          bugs={summary.recentlyCreated}
          dateField="createdAt"
        />
        <RecentBugsCard
          title="Recently updated"
          description="Latest changes from the team."
          bugs={summary.recentlyUpdated}
          dateField="updatedAt"
        />
      </div>
    </div>
  );
}

function ChartCard({
  title,
  description,
  total,
  children,
}: {
  title: string;
  description: string;
  total: number;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-fg">{title}</h2>
          <p className="mt-0.5 text-xs text-fg-subtle">{description}</p>
        </div>
        <span className="whitespace-nowrap rounded-full border border-line bg-surface-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-fg-muted">
          {total.toLocaleString()} total
        </span>
      </div>
      {children}
    </section>
  );
}

function ChartLegend({ items }: { items: { key: string; label: string; color: string; count: number }[] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item.key}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-2.5 py-1 text-xs text-fg-muted"
        >
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: item.color }}
            aria-hidden="true"
          />
          {item.label}
          <span className="font-medium tabular-nums text-fg-secondary">{item.count.toLocaleString()}</span>
        </span>
      ))}
    </div>
  );
}

function RecentBugsCard({
  title,
  description,
  bugs,
  dateField,
}: {
  title: string;
  description: string;
  bugs: BugSummary[];
  dateField: 'createdAt' | 'updatedAt';
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-fg">{title}</h2>
          <p className="mt-0.5 text-xs text-fg-subtle">{description}</p>
        </div>
        <Link
          to="/bugs"
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
        >
          View all
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
      {bugs.length === 0 ? (
        <p className="px-5 py-6 text-sm text-fg-subtle">Nothing to show yet.</p>
      ) : (
        <ul className="divide-y divide-line">
          {bugs.map((bug) => (
            <li key={bug.id}>
              <Link
                to={`/bugs/${bug.id}`}
                className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-hover"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-fg transition-colors group-hover:text-primary">
                    {bug.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-fg-subtle">
                    <span className="truncate">{bug.project.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px]">{bug.id.slice(0, 8)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatShortDate(bug[dateField])}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge status={bug.status} />
                  <ChevronRight
                    size={15}
                    className="hidden text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg-muted sm:block"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function formatShortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
