import { LucideIcon, Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ThemePreference } from '../utils/theme';

const OPTIONS: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

export default function ThemeSwitcher() {
  const { preference, setPreference } = useTheme();

  return (
    <div role="group" aria-label="Theme" className="inline-flex items-center gap-0.5 rounded-md border border-line p-0.5">
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const isSelected = preference === value;
        return (
          <button
            key={value}
            type="button"
            title={label}
            aria-pressed={isSelected}
            onClick={() => setPreference(value)}
            className={`flex items-center justify-center rounded px-2 py-1 text-sm font-medium transition-colors ${
              isSelected ? 'bg-primary-soft text-primary-soft-fg' : 'text-fg-subtle hover:bg-surface-hover hover:text-fg-muted'
            }`}
          >
            <Icon size={16} aria-hidden="true" />
            <span className="sr-only">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
