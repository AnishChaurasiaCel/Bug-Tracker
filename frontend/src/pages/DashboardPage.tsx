import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import { Bug as BugIcon, CircleAlert, CircleCheck, Clock, ListChecks, UserRound } from 'lucide-react';
import { fetchDashboardSummary } from '../services/dashboardApi';
import { DashboardSummary, BugSummary } from '../types';
import { getErrorMessage } from '../utils/errors';
import { PRIORITY_COLORS, PRIORITY_LABELS, STATUS_COLORS, STATUS_LABELS } from '../utils/bugDisplay';
import StatTile from '../components/StatTile';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function DashboardPage() {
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
    return <p className="text-sm text-gray-500">Loading dashboard…</p>;
  }

  if (status === 'error' || !summary) {
    return (
      <p role="alert" className="text-sm text-red-600">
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
          <Link to="/bugs" className="text-sm font-medium text-gray-900 underline">
            Go to Bugs
          </Link>
        }
      />
    );
  }

  const statusChartData = summary.statusDistribution.map((d) => ({ ...d, label: STATUS_LABELS[d.status] }));
  const priorityChartData = summary.priorityDistribution.map((d) => ({ ...d, label: d.priority }));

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
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={statusChartData} barCategoryGap="20%">
              <CartesianGrid vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={{ stroke: '#d1d5db' }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} width={32} />
              <Tooltip cursor={{ fill: '#f3f4f6' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={32}>
                {statusChartData.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                ))}
                <LabelList dataKey="count" position="top" style={{ fill: '#374151', fontSize: 12 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <ChartLegend
            items={summary.statusDistribution.map((d) => ({ key: d.status, label: STATUS_LABELS[d.status], color: STATUS_COLORS[d.status] }))}
          />
        </ChartCard>

        <ChartCard title="Bug priority distribution">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={priorityChartData} barCategoryGap="20%">
              <CartesianGrid vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={{ stroke: '#d1d5db' }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} width={32} />
              <Tooltip cursor={{ fill: '#f3f4f6' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={32}>
                {priorityChartData.map((entry) => (
                  <Cell key={entry.priority} fill={PRIORITY_COLORS[entry.priority]} />
                ))}
                <LabelList dataKey="count" position="top" style={{ fill: '#374151', fontSize: 12 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <ChartLegend
            items={summary.priorityDistribution.map((d) => ({
              key: d.priority,
              label: PRIORITY_LABELS[d.priority],
              color: PRIORITY_COLORS[d.priority],
            }))}
          />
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
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold text-gray-900">{title}</h2>
      {children}
    </div>
  );
}

function ChartLegend({ items }: { items: { key: string; label: string; color: string }[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
      {items.map((item) => (
        <span key={item.key} className="inline-flex items-center gap-1.5 text-xs text-gray-600">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
          {item.label}
        </span>
      ))}
    </div>
  );
}

function RecentBugsCard({ title, bugs }: { title: string; bugs: BugSummary[] }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold text-gray-900">{title}</h2>
      {bugs.length === 0 ? (
        <p className="text-sm text-gray-500">Nothing to show yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-gray-100">
          {bugs.map((bug) => (
            <li key={bug.id} className="flex items-center justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <Link to={`/bugs/${bug.id}`} className="block truncate text-sm font-medium text-gray-900 hover:underline">
                  {bug.title}
                </Link>
                <span className="text-xs text-gray-500">{bug.project.name}</span>
              </div>
              <StatusBadge status={bug.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
