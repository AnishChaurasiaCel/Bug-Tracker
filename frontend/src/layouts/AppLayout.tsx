import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Bug, FolderKanban, Users, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeSwitcher from '../components/ThemeSwitcher';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/bugs', label: 'Bugs', icon: Bug },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/users', label: 'Users', icon: Users },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-sidebar-line bg-sidebar">
        <div className="flex items-center gap-2.5 border-b border-sidebar-line px-5 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-active text-sidebar-active-fg shadow-sm">
            <Bug size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="block truncate text-sm font-semibold tracking-tight text-sidebar-fg-strong">Bug Tracker</span>
            <span className="block truncate text-[11px] font-medium text-sidebar-fg/80">Engineering workspace</span>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-sidebar-fg/70">
            Workspace
          </p>
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sidebar-active text-sidebar-active-fg shadow-sm'
                    : 'text-sidebar-fg hover:bg-sidebar-muted hover:text-sidebar-fg-strong'
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-sidebar-line px-5 py-3">
          <p className="text-[11px] font-medium text-sidebar-fg/70">Bug Tracking System</p>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-surface/95 px-6 py-3 backdrop-blur">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">Workspace</p>
            <p className="truncate text-base font-semibold tracking-tight text-fg">Bug Tracking System</p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeSwitcher />
            {user && (
              <div className="flex items-center gap-2 border-l border-line pl-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-soft-fg">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden text-sm font-medium text-fg-muted sm:block">{user.name}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
            >
              <LogOut size={16} aria-hidden="true" />
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
