import { useTheme } from '../context/ThemeContext';
import { BugStatus } from '../types';
import { STATUS_LABELS, getStatusColors } from '../utils/bugDisplay';

const STATUS_TONE_CLASSES: Record<BugStatus, string> = {
  OPEN: 'border-tone-blue-line bg-tone-blue-soft text-tone-blue-fg',
  IN_PROGRESS: 'border-tone-amber-line bg-tone-amber-soft text-tone-amber-fg',
  RESOLVED: 'border-tone-emerald-line bg-tone-emerald-soft text-tone-emerald-fg',
  CLOSED: 'border-tone-slate-line bg-tone-slate-soft text-tone-slate-fg',
  REOPENED: 'border-tone-rose-line bg-tone-rose-soft text-tone-rose-fg',
};

export default function StatusBadge({ status }: { status: BugStatus }) {
  const { resolvedTheme } = useTheme();

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_TONE_CLASSES[status]}`}
    >
      <span
        className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: getStatusColors(resolvedTheme)[status] }}
        aria-hidden="true"
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
