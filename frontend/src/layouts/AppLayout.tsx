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
        <div className="flex h-14 items-center gap-2.5 border-b border-sidebar-line px-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-fg shadow-sm">
            <Bug size={16} aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-sidebar-fg-strong">Bug Tracker</span>
        </div>
        <nav aria-label="Main" className="flex flex-col gap-0.5 p-3">
          <span className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-fg">Workspace</span>
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-sidebar-active font-semibold text-sidebar-active-fg'
                    : 'font-medium text-sidebar-fg hover:bg-sidebar-muted hover:text-sidebar-fg-strong'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -left-3 top-1.5 bottom-1.5 w-1 rounded-r-full bg-primary" aria-hidden="true" />
                  )}
                  <Icon size={17} strokeWidth={isActive ? 2.4 : 2} aria-hidden="true" />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-surface/90 px-6 backdrop-blur">
          <h1 className="text-sm font-semibold text-fg">Bug Tracking System</h1>
          <div className="flex items-center gap-3">
            <ThemeSwitcher />
            {user && (
              <div className="flex items-center gap-2 border-l border-line pl-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-soft-fg">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="text-sm font-medium text-fg-muted">{user.name}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
            >
              <LogOut size={16} aria-hidden="true" />
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 p-6">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
