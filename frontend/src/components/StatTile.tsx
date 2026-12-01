import { LucideIcon } from 'lucide-react';

export type StatTone = 'indigo' | 'blue' | 'amber' | 'emerald' | 'rose' | 'violet' | 'slate';

const TONE_CLASSES: Record<StatTone, string> = {
  indigo: 'bg-tone-indigo-soft text-tone-indigo-fg ring-tone-indigo-line',
  blue: 'bg-tone-blue-soft text-tone-blue-fg ring-tone-blue-line',
  amber: 'bg-tone-amber-soft text-tone-amber-fg ring-tone-amber-line',
  emerald: 'bg-tone-emerald-soft text-tone-emerald-fg ring-tone-emerald-line',
  rose: 'bg-tone-rose-soft text-tone-rose-fg ring-tone-rose-line',
  violet: 'bg-tone-violet-soft text-tone-violet-fg ring-tone-violet-line',
  slate: 'bg-tone-slate-soft text-tone-slate-fg ring-tone-slate-line',
};

interface StatTileProps {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: StatTone;
}

export default function StatTile({ label, value, icon: Icon, tone = 'indigo' }: StatTileProps) {
  return (
    <div className="group rounded-xl border border-line bg-surface p-4 shadow-sm transition-colors hover:border-line-strong sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">{label}</p>
          <p className="mt-2 text-2xl font-semibold leading-none tracking-tight tabular-nums text-fg">
            {value.toLocaleString()}
          </p>
        </div>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${TONE_CLASSES[tone]}`}
        >
          <Icon size={19} strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
