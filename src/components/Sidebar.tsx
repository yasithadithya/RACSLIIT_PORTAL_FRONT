import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useLogout } from '../hooks/useAuth';
import NotificationBell from './NotificationBell';
import ThemeToggle from './ThemeToggle';
import {
  LayoutDashboard,
  FolderKanban,
  Calendar,
  CheckSquare,
  FileText,
  LogOut,
  Users,
  ScanLine,
  Menu,
  X,
  MapPin,
  Sparkles,
} from 'lucide-react';

export default function Sidebar() {
  const { user, hasPermission, isAdmin } = useAuthStore();
  const logoutMutation = useLogout();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => navigate('/login'),
    });
  };

  // Build nav items based on user permissions
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, show: true },
    { name: 'Projects', path: '/projects', icon: FolderKanban, show: true },
    { name: 'Calendar', path: '/calendar', icon: Calendar, show: true },
    { name: 'Venue Booking', path: '/venue-booking', icon: MapPin, show: true },
    { name: 'Scanner', path: '/scanner', icon: ScanLine, show: true },
    { name: 'Attendance', path: '/attendance', icon: CheckSquare, show: hasPermission('events', 'read') || isAdmin() },
    { name: 'Minutes', path: '/minutes', icon: FileText, show: hasPermission('minutes', 'read') || isAdmin() },
    { name: 'My Tasks', path: '/my-tasks', icon: CheckSquare, show: true },
    { name: 'Reports', path: '/reports', icon: FileText, show: hasPermission('reports', 'read') || isAdmin() },
    { name: 'Members', path: '/members', icon: Users, show: hasPermission('users', 'read') || hasPermission('users', 'approve') || isAdmin() },
  ].filter((item) => item.show);

  const roleName = user?.role?.name || '';

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white shrink-0 group-hover:bg-primary-700 transition-colors">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">RACSLIIT</span>
        </Link>
        {/* Mobile close button */}
        <button
          onClick={() => setMobileOpen(false)}
          className="md:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav */}
      <div className="flex flex-col flex-1 py-4 overflow-y-auto">
        <nav className="flex-1 px-3 space-y-0.5">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className={`h-[18px] w-[18px] flex-shrink-0 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User footer */}
      <div className="border-t border-zinc-200 dark:border-zinc-800 p-3 shrink-0">
        <div className="flex items-center gap-1 mb-2 px-1">
          <div className="flex-1" />
          <ThemeToggle />
          <NotificationBell />
        </div>
        <div className="flex items-center gap-3 min-w-0 px-2 py-2 rounded-lg">
          <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{roleName}</p>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
            className="btn-icon shrink-0 hover:text-red-600 dark:hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-40 md:hidden bg-primary-600 text-white p-2 rounded-lg shadow-lg shadow-primary-600/20"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-zinc-950/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — desktop: always visible, mobile: slide in */}
      <div
        className={`fixed md:sticky md:top-0 inset-y-0 left-0 z-50 flex flex-col w-64 h-screen bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 transform transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {sidebarContent}
      </div>
    </>
  );
}
