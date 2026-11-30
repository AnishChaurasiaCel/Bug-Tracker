import { LucideIcon } from 'lucide-react';

interface StatTileProps {
  label: string;
  value: number;
  icon: LucideIcon;
}

export default function StatTile({ label, value, icon: Icon }: StatTileProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-600">
        <Icon size={18} />
      </div>
      <div>
        <div className="text-xs font-medium text-gray-500">{label}</div>
        <div className="text-xl font-semibold text-gray-900">{value.toLocaleString()}</div>
      </div>
    </div>
  );
}
