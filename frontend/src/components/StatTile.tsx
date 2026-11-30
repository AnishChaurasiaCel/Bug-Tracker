import { LucideIcon } from 'lucide-react';

interface StatTileProps {
  label: string;
  value: number;
  icon: LucideIcon;
}

export default function StatTile({ label, value, icon: Icon }: StatTileProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 shadow-sm">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary-soft-fg">
        <Icon size={18} />
      </div>
      <div>
        <div className="text-xs font-medium text-fg-subtle">{label}</div>
        <div className="text-xl font-semibold text-fg">{value.toLocaleString()}</div>
      </div>
    </div>
  );
}
