import { useTheme } from '../context/ThemeContext';
import { BugStatus } from '../types';
import { STATUS_LABELS, getStatusColors } from '../utils/bugDisplay';

const PILL_CLASSES: Record<BugStatus, string> = {
  OPEN: 'border-tone-info-line bg-tone-info text-tone-info-fg',
  IN_PROGRESS: 'border-tone-warning-line bg-tone-warning text-tone-warning-fg',
  RESOLVED: 'border-tone-success-line bg-tone-success text-tone-success-fg',
  CLOSED: 'border-tone-violet-line bg-tone-violet text-tone-violet-fg',
  REOPENED: 'border-tone-danger-line bg-tone-danger text-tone-danger-fg',
};

interface StatusBadgeProps {
  status: BugStatus;
  variant?: 'dot' | 'pill';
}

export default function StatusBadge({ status, variant = 'dot' }: StatusBadgeProps) {
  const { resolvedTheme } = useTheme();
  const dot = (
    <span
      className={`inline-block shrink-0 rounded-full ${variant === 'pill' ? 'h-1.5 w-1.5' : 'h-2 w-2'}`}
      style={{ backgroundColor: getStatusColors(resolvedTheme)[status] }}
      aria-hidden="true"
    />
  );

  if (variant === 'pill') {
    return (
      <span
        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${PILL_CLASSES[status]}`}
      >
        {dot}
        {STATUS_LABELS[status]}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
      {dot}
      {STATUS_LABELS[status]}
    </span>
  );
}
