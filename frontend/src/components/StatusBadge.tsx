import { useTheme } from '../context/ThemeContext';
import { BugStatus } from '../types';
import { STATUS_LABELS, getStatusColors } from '../utils/bugDisplay';

export default function StatusBadge({ status }: { status: BugStatus }) {
  const { resolvedTheme } = useTheme();

  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
      <span
        className="inline-block h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: getStatusColors(resolvedTheme)[status] }}
        aria-hidden="true"
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
