import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useLogout } from '../hooks/useAuth';
import NotificationBell from './NotificationBell';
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
  MapPin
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
      <div className="flex items-center justify-between h-16 px-6 border-b border-secondary-700/50">
        <Link to="/dashboard" className="text-xl font-bold tracking-tight text-white">
          RACSLIIT
        </Link>
        {/* Mobile close button */}
        <button
          onClick={() => setMobileOpen(false)}
          className="md:hidden p-1 text-secondary-200 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav */}
      <div className="flex flex-col flex-1 py-4 overflow-y-auto">
        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150 ${
                  isActive
                    ? 'bg-white/10 text-white border-l-3 border-primary-400'
                    : 'text-secondary-200 hover:bg-white/5 hover:text-white border-l-3 border-transparent'
                }`}
              >
                <Icon className="mr-3 h-[18px] w-[18px] flex-shrink-0" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User footer */}
      <div className="border-t border-secondary-700/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-primary-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-secondary-300 truncate">{roleName}</p>
            </div>
          </div>
          <NotificationBell />
        </div>
        <button
          onClick={handleLogout}
          className="group flex w-full items-center px-3 py-2 text-sm font-medium rounded-lg text-red-300 hover:bg-white/5 hover:text-red-200 transition-colors"
        >
          <LogOut className="mr-3 h-4 w-4 flex-shrink-0" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-40 md:hidden bg-secondary-600 text-white p-2 rounded-lg shadow-lg"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — desktop: always visible, mobile: slide in */}
      <div
        className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col w-64 bg-secondary-600 min-h-screen transform transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {sidebarContent}
      </div>
    </>
  );
}
