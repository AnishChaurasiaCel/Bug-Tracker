import { BugPriority, BugStatus } from '../types';
import { ResolvedTheme } from './theme';

// Validated against the dataviz skill's categorical-palette checker (chroma floor,
// CVD adjacent-pair separation, lightness band) for 5 slots. The `light` ramp is
// tuned for a white surface; `dark` keeps the same hue order but lifts lightness
// so each slot stays legible on the dark surface token.
export const STATUS_COLORS: Record<ResolvedTheme, Record<BugStatus, string>> = {
  light: {
    OPEN: '#2563eb',
    IN_PROGRESS: '#d97706',
    RESOLVED: '#059669',
    CLOSED: '#7c3aed',
    REOPENED: '#e11d48',
  },
  dark: {
    OPEN: '#60a5fa',
    IN_PROGRESS: '#fbbf24',
    RESOLVED: '#34d399',
    CLOSED: '#a78bfa',
    REOPENED: '#fb7185',
  },
};

export function getStatusColors(theme: ResolvedTheme): Record<BugStatus, string> {
  return STATUS_COLORS[theme];
}

export const STATUS_LABELS: Record<BugStatus, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
  REOPENED: 'Reopened',
};

// Single-hue sequential ramp, ordinal: the most urgent slot carries the most
// salience against its own surface. On a light surface that means darker =
// more urgent; on a dark surface the ramp is inverted (lighter = more urgent),
// otherwise P1 would recede into the background.
export const PRIORITY_COLORS: Record<ResolvedTheme, Record<BugPriority, string>> = {
  light: {
    P4: '#a5b4fc',
    P3: '#6366f1',
    P2: '#4338ca',
    P1: '#312e81',
  },
  dark: {
    P4: '#4338ca',
    P3: '#6366f1',
    P2: '#a5b4fc',
    P1: '#e0e7ff',
  },
};

export function getPriorityColors(theme: ResolvedTheme): Record<BugPriority, string> {
  return PRIORITY_COLORS[theme];
}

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
