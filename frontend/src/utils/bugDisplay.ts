import { BugPriority, BugStatus } from '../types';

// Validated against the dataviz skill's categorical-palette checker (chroma floor,
// CVD adjacent-pair separation, lightness band) for 5 slots on a light surface.
export const STATUS_COLORS: Record<BugStatus, string> = {
  OPEN: '#2a78d6',
  IN_PROGRESS: '#eda100',
  RESOLVED: '#008300',
  CLOSED: '#4a3aa7',
  REOPENED: '#e34948',
};

export const STATUS_LABELS: Record<BugStatus, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
  REOPENED: 'Reopened',
};

// Single-hue sequential ramp (light -> dark), ordinal: darker = more urgent.
export const PRIORITY_COLORS: Record<BugPriority, string> = {
  P4: '#86b6ef',
  P3: '#3987e5',
  P2: '#1c5cab',
  P1: '#0d366b',
};

export const PRIORITY_LABELS: Record<BugPriority, string> = {
  P1: 'P1 - Critical',
  P2: 'P2 - High',
  P3: 'P3 - Medium',
  P4: 'P4 - Low',
};

export const SEVERITY_LABELS: Record<string, string> = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
};

export const ENVIRONMENT_LABELS: Record<string, string> = {
  DEVELOPMENT: 'Development',
  QA: 'QA',
  PRODUCTION: 'Production',
};

const ACTIVITY_FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  description: 'Description',
  projectId: 'Project',
  environment: 'Environment',
  severity: 'Severity',
  priority: 'Priority',
  status: 'Status',
  assigneeId: 'Assigned developer',
  resolutionDetails: 'Resolution details',
};

export function formatActivityFieldLabel(field: string): string {
  return ACTIVITY_FIELD_LABELS[field] ?? field;
}

export function formatActivityValue(field: string, value: string | null): string {
  if (value === null) {
    return field === 'assigneeId' ? 'Unassigned' : '—';
  }
  switch (field) {
    case 'environment':
      return ENVIRONMENT_LABELS[value] ?? value;
    case 'severity':
      return SEVERITY_LABELS[value] ?? value;
    case 'priority':
      return PRIORITY_LABELS[value as BugPriority] ?? value;
    case 'status':
      return STATUS_LABELS[value as BugStatus] ?? value;
    case 'projectId':
    case 'assigneeId':
      return value.slice(0, 8);
    default:
      return value.length > 60 ? `${value.slice(0, 60)}…` : value;
  }
}
