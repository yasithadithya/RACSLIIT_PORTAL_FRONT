import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useLogout } from '../hooks/useAuth';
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
      {/* Brand */}
      <div className="px-6 mb-6 flex flex-col gap-1 shrink-0">
        <div className="flex items-center justify-between">
          <Link to="/dashboard" className="text-lg font-bold tracking-tight text-white">
            Rotaract SLIIT
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1 rounded text-white/70 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Portal Management</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto px-0">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-5 py-3 text-sm border-l-4 transition-colors duration-150 ${
                isActive
                  ? 'border-primary-600 bg-white/10 text-white font-semibold'
                  : 'border-transparent text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="h-[18px] w-[18px] flex-shrink-0" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto flex flex-col gap-0.5 border-t border-white/15 pt-3 shrink-0">
        <div className="flex items-center gap-3 px-5 py-2">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-white/60 truncate">{roleName}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-5 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors duration-150"
        >
          <LogOut className="h-[18px] w-[18px] flex-shrink-0" />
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
        className="fixed top-4 left-4 z-40 md:hidden bg-secondary-600 text-white p-2 rounded shadow-lg"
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
        className={`fixed md:sticky md:top-0 inset-y-0 left-0 z-50 flex flex-col w-[280px] h-screen bg-secondary-600 py-6 transform transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {sidebarContent}
      </div>
    </>
  );
}
