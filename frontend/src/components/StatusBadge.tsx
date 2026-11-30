import { BugStatus } from '../types';
import { STATUS_COLORS, STATUS_LABELS } from '../utils/bugDisplay';

export default function StatusBadge({ status }: { status: BugStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-gray-700">
      <span
        className="inline-block h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: STATUS_COLORS[status] }}
        aria-hidden="true"
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
