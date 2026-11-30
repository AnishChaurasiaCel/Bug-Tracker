import { BugPriority } from '../types';

const PRIORITY_CLASSES: Record<BugPriority, string> = {
  P1: 'bg-red-50 text-red-700',
  P2: 'bg-orange-50 text-orange-700',
  P3: 'bg-yellow-50 text-yellow-700',
  P4: 'bg-gray-100 text-gray-600',
};

export default function PriorityBadge({ priority }: { priority: BugPriority }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_CLASSES[priority]}`}>{priority}</span>
  );
}
