import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import NotificationBell from './NotificationBell';
import ThemeToggle from './ThemeToggle';
import { useAuthStore } from '../store/authStore';

interface LayoutProps {
  children: ReactNode;
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Portal Management',
  '/projects': 'Projects',
  '/calendar': 'Calendar',
  '/venue-booking': 'Venue Booking',
  '/scanner': 'Mark Attendance',
  '/attendance': 'Attendance',
  '/minutes': 'Minutes',
  '/my-tasks': 'My Tasks',
  '/reports': 'Reports',
  '/members': 'Members',
  '/profile': 'My Profile',
};

export default function Layout({ children }: LayoutProps) {
  const { user } = useAuthStore();
  const location = useLocation();
  const pageTitle = Object.entries(PAGE_TITLES).find(([path]) => location.pathname.startsWith(path))?.[1] ?? 'Portal Management';

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-zinc-950 font-sans transition-colors duration-200">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between h-16 w-full px-4 md:px-8 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-4 pl-12 md:pl-0">
            <span className="hidden md:block text-lg font-bold text-primary-700 dark:text-primary-400">{pageTitle}</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <NotificationBell />
            <Link
              to="/profile"
              title="My Profile"
              className="w-8 h-8 rounded-full bg-secondary-600 flex items-center justify-center text-xs font-bold text-white shrink-0 ml-1 hover:ring-2 hover:ring-secondary-300 dark:hover:ring-secondary-700 transition-all"
            >
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </Link>
          </div>
        </header>
        <main className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto">
          <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 md:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
