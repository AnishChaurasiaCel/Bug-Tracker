import { BugPriority } from '../types';

const PRIORITY_CLASSES: Record<BugPriority, string> = {
  P1: 'border-badge-critical-line bg-badge-critical text-badge-critical-fg',
  P2: 'border-badge-high-line bg-badge-high text-badge-high-fg',
  P3: 'border-badge-medium-line bg-badge-medium text-badge-medium-fg',
  P4: 'border-badge-low-line bg-badge-low text-badge-low-fg',
};

export default function PriorityBadge({ priority }: { priority: BugPriority }) {
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${PRIORITY_CLASSES[priority]}`}>{priority}</span>
  );
}
