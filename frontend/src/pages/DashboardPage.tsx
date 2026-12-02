import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bug as BugIcon, CircleAlert, CircleCheck, Clock, Inbox, ListChecks, UserRound } from 'lucide-react';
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

const CARD_CLASS = 'rounded-xl border border-line bg-surface shadow-sm dark:shadow-none';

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
    return <DashboardSkeleton />;
  }

  if (status === 'error' || !summary) {
    return (
      <div role="alert" className="flex items-start gap-3 rounded-xl border border-tone-danger-line bg-tone-danger p-4 text-sm text-tone-danger-fg">
        <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-medium">Couldn&apos;t load the dashboard</p>
          <p className="mt-0.5">{error}</p>
        </div>
      </div>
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
    fullLabel: PRIORITY_LABELS[d.priority],
    count: d.count,
    color: priorityColors[d.priority],
  }));
  // The chart axis shows the short code (P1) while the legend spells it out.
  const priorityLegendItems = summary.priorityDistribution.map((d) => ({
    key: d.priority,
    label: PRIORITY_LABELS[d.priority],
    color: priorityColors[d.priority],
  }));

  const shareOfTotal = (count: number) => `${Math.round((count / summary.totalBugs) * 100)}% of all bugs`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader />

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Total bugs" value={summary.totalBugs} icon={BugIcon} tone="primary" hint="Across all projects" />
        <StatTile label="Open" value={summary.openBugs} icon={ListChecks} tone="info" hint={shareOfTotal(summary.openBugs)} />
        <StatTile
          label="In progress"
          value={summary.inProgressBugs}
          icon={Clock}
          tone="warning"
          hint={shareOfTotal(summary.inProgressBugs)}
        />
        <StatTile
          label="Resolved"
          value={summary.resolvedBugs}
          icon={CircleCheck}
          tone="success"
          hint={shareOfTotal(summary.resolvedBugs)}
        />
        <StatTile
          label="Critical / high priority"
          value={summary.criticalHighPriorityCount}
          icon={CircleAlert}
          tone="danger"
          hint="Critical or high severity"
        />
        <StatTile label="Assigned to me" value={summary.assignedToMeCount} icon={UserRound} tone="violet" hint="Any status" />
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Bug status distribution" description="Number of bugs in each workflow state">
          <DistributionBarChart data={statusChartData} title="Bug status distribution" />
          <ChartLegend items={statusChartData} />
        </ChartCard>

        <ChartCard title="Bug priority distribution" description="Number of bugs at each priority level">
          <DistributionBarChart data={priorityChartData} title="Bug priority distribution" />
          <ChartLegend items={priorityLegendItems} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RecentBugsCard title="Recently created" bugs={summary.recentlyCreated} timestamp="createdAt" />
        <RecentBugsCard title="Recently updated" bugs={summary.recentlyUpdated} timestamp="updatedAt" />
      </div>
    </div>
  );
}

function PageHeader() {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-fg">Dashboard</h2>
        <p className="mt-1 text-sm text-fg-subtle">An overview of bug activity across all projects.</p>
      </div>
      <Link
        to="/bugs"
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-fg-secondary shadow-sm transition-colors hover:bg-surface-hover hover:text-fg dark:shadow-none"
      >
        View all bugs
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}

function CardHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-fg-subtle">{description}</p>}
      </div>
      {action}
    </div>
  );
}

function ChartCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className={`${CARD_CLASS} overflow-hidden`}>
      <div className="border-b border-line bg-surface-muted px-5 py-3.5">
        <CardHeader title={title} description={description} />
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function ChartLegend({ items }: { items: { key: string; label: string; color: string }[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-4">
      {items.map((item) => (
        <li key={item.key} className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted">
          <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: item.color }} aria-hidden="true" />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

const relativeTime = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
];

function formatRelative(iso: string): string {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  if (!Number.isFinite(seconds)) return '';
  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= size) {
      return relativeTime.format(Math.round(seconds / size), unit);
    }
  }
  return 'just now';
}

function RecentBugsCard({ title, bugs, timestamp }: { title: string; bugs: BugSummary[]; timestamp: 'createdAt' | 'updatedAt' }) {
  return (
    <section className={`${CARD_CLASS} flex flex-col overflow-hidden`}>
      <div className="border-b border-line bg-surface-muted px-5 py-3.5">
        <CardHeader
          title={title}
          action={
            <Link to="/bugs" className="text-xs font-medium text-primary hover:text-primary-hover hover:underline">
              View all
            </Link>
          }
        />
      </div>
      {bugs.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-10 text-center">
          <Inbox size={20} className="text-fg-subtle" aria-hidden="true" />
          <p className="text-sm text-fg-subtle">Nothing to show yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {bugs.map((bug) => (
            <li key={bug.id}>
              <Link
                to={`/bugs/${bug.id}`}
                className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-offset-[-2px]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-fg group-hover:text-primary">{bug.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-fg-subtle">
                    <span className="truncate">{bug.project.name}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={bug[timestamp]} title={new Date(bug[timestamp]).toLocaleString()} className="shrink-0">
                      {formatRelative(bug[timestamp])}
                    </time>
                  </p>
                </div>
                <StatusBadge status={bug.status} variant="pill" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <p className="sr-only" role="status">
        Loading dashboard…
      </p>
      <div className="animate-pulse space-y-2" aria-hidden="true">
        <div className="h-6 w-40 rounded bg-surface-hover" />
        <div className="h-4 w-72 rounded bg-surface-hover" />
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={`${CARD_CLASS} h-[118px] animate-pulse p-4`}>
            <div className="h-3 w-20 rounded bg-surface-hover" />
            <div className="mt-6 h-7 w-12 rounded bg-surface-hover" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-hidden="true">
        {[0, 1].map((i) => (
          <div key={i} className={`${CARD_CLASS} h-[340px] animate-pulse p-5`}>
            <div className="h-4 w-48 rounded bg-surface-hover" />
            <div className="mt-6 h-[240px] rounded-lg bg-surface-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
