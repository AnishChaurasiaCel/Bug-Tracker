import { BugSeverity } from '../types';
import { SEVERITY_LABELS } from '../utils/bugDisplay';

const SEVERITY_CLASSES: Record<BugSeverity, string> = {
  CRITICAL: 'bg-red-50 text-red-700',
  HIGH: 'bg-orange-50 text-orange-700',
  MEDIUM: 'bg-yellow-50 text-yellow-700',
  LOW: 'bg-gray-100 text-gray-600',
};

export default function SeverityBadge({ severity }: { severity: BugSeverity }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${SEVERITY_CLASSES[severity]}`}>
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
