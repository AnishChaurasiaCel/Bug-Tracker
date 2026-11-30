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
      <aside className="w-60 shrink-0 border-r border-sidebar-line bg-sidebar">
        <div className="flex items-center gap-2 border-b border-sidebar-line px-4 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-fg">
            <Bug size={18} aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight text-sidebar-fg-strong">Bug Tracker</span>
        </div>
        <nav className="flex flex-col gap-1 p-2">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sidebar-active text-sidebar-active-fg shadow-sm'
                    : 'text-sidebar-fg hover:bg-sidebar-muted hover:text-sidebar-fg-strong'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-surface px-6 py-3">
          <h1 className="text-base font-semibold text-fg">Bug Tracking System</h1>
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
              className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-fg-muted hover:bg-surface-hover hover:text-fg"
            >
              <LogOut size={16} />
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
