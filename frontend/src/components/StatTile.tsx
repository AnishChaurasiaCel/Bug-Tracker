import { LucideIcon } from 'lucide-react';

export type StatTone = 'primary' | 'info' | 'warning' | 'success' | 'danger' | 'violet';

// Each card is washed with its tone, fading into the surface colour, and framed
// by a matching tinted border. The icon sits in a surface-coloured chip.
const TONE_CLASSES: Record<StatTone, { card: string; icon: string }> = {
  primary: { card: 'from-primary-soft border-primary/25', icon: 'text-primary-soft-fg ring-primary/25' },
  info: { card: 'from-tone-info border-tone-info-line/70', icon: 'text-tone-info-fg ring-tone-info-line' },
  warning: { card: 'from-tone-warning border-tone-warning-line/70', icon: 'text-tone-warning-fg ring-tone-warning-line' },
  success: { card: 'from-tone-success border-tone-success-line/70', icon: 'text-tone-success-fg ring-tone-success-line' },
  danger: { card: 'from-tone-danger border-tone-danger-line/70', icon: 'text-tone-danger-fg ring-tone-danger-line' },
  violet: { card: 'from-tone-violet border-tone-violet-line/70', icon: 'text-tone-violet-fg ring-tone-violet-line' },
};

interface StatTileProps {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: StatTone;
  hint?: string;
}

export default function StatTile({ label, value, icon: Icon, tone = 'primary', hint }: StatTileProps) {
  const classes = TONE_CLASSES[tone];

  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border bg-gradient-to-br from-45% to-surface p-4 shadow-sm transition-shadow hover:shadow-md dark:shadow-none ${classes.card}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold leading-5 text-fg-muted">{label}</span>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface shadow-sm ring-1 ring-inset dark:shadow-none ${classes.icon}`}>
          <Icon size={16} strokeWidth={2.25} aria-hidden="true" />
        </span>
      </div>
      <div>
        <div className="text-2xl font-semibold tracking-tight text-fg tabular-nums">{value.toLocaleString()}</div>
        <div className="mt-0.5 h-4 truncate text-xs text-fg-muted">{hint}</div>
      </div>
    </div>
  );
}
