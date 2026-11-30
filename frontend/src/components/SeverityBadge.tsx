import { BugSeverity } from '../types';
import { SEVERITY_LABELS } from '../utils/bugDisplay';

const SEVERITY_CLASSES: Record<BugSeverity, string> = {
  CRITICAL: 'border-badge-critical-line bg-badge-critical text-badge-critical-fg',
  HIGH: 'border-badge-high-line bg-badge-high text-badge-high-fg',
  MEDIUM: 'border-badge-medium-line bg-badge-medium text-badge-medium-fg',
  LOW: 'border-badge-low-line bg-badge-low text-badge-low-fg',
};

export default function SeverityBadge({ severity }: { severity: BugSeverity }) {
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${SEVERITY_CLASSES[severity]}`}>
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
