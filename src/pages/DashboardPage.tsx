import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useProjects } from '../hooks/useProjects';
import { useEvents } from '../hooks/useEvents';
import { useMyActionItems } from '../hooks/useMinutes';
import { useUsers } from '../hooks/useAuth';
import apiClient from '../api/client';
import { LayoutDashboard, Activity, CheckSquare, Users, Bell, Calendar as CalendarIcon, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  const { user, isAdmin } = useAuthStore();
  const admin = isAdmin();

  // Server-side avenue scoping (see project.controller.ts scopedAvenue) already narrows
  // this to "my avenue's ongoing projects" for avenue-scoped roles, and "all" for admins/President.
  const { data: projectsData } = useProjects({ status: 'ongoing', limit: 5 });
  const { data: actionItems } = useMyActionItems();
  const { data: upcomingEvents } = useEvents({
    start: new Date().toISOString(),
    end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  });
  const { data: notifications } = useQuery({
    queryKey: ['notifications', 'dashboard-recent'],
    queryFn: async () => {
      const res = await apiClient.get('/notifications');
      return res.data as any[];
    },
  });
  // Club-wide KPI, only fetched (and only shown) for admin/President roles
  const { data: activeMembersData } = useUsers({ status: 'active', limit: 1 }, { enabled: admin });

  const pendingTaskCount = (actionItems || []).filter((item: any) => item.status !== 'done').length;
  const activeProjectCount = projectsData?.pagination?.total ?? 0;
  const sortedUpcomingEvents = (upcomingEvents || [])
    .slice()
    .sort((a: any, b: any) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 5);
  const recentNotifications = (notifications || []).slice(0, 5);

  const statCards = [
    {
      label: 'Current Status',
      value: user?.status || 'Active',
      capitalize: true,
      icon: Activity,
      tint: 'bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400',
    },
    {
      label: admin ? 'Active Projects (Club-wide)' : "My Avenue's Active Projects",
      value: activeProjectCount,
      icon: LayoutDashboard,
      tint: 'bg-secondary-50 text-secondary-600 dark:bg-secondary-500/10 dark:text-secondary-400',
    },
    {
      label: 'Pending Tasks',
      value: pendingTaskCount,
      icon: CheckSquare,
      tint: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    },
    ...(admin
      ? [{
          label: 'Total Active Members',
          value: activeMembersData?.pagination?.total ?? '—',
          icon: Users,
          tint: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
        }]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Dashboard</h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">Welcome back, {user?.firstName}. Here's what's happening today.</p>
      </div>

      <div className={`grid grid-cols-1 sm:grid-cols-2 ${admin ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4`}>
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card flex items-center gap-4 p-5">
              <div className={`p-3 rounded-xl shrink-0 ${stat.tint}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">{stat.label}</p>
                <p className={`text-2xl font-bold text-zinc-900 dark:text-white ${stat.capitalize ? 'capitalize' : ''}`}>{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-zinc-400" /> Recent Activity
          </h2>
          {recentNotifications.length === 0 ? (
            <div className="text-center py-10 text-sm text-zinc-400 dark:text-zinc-500">
              No recent activity to show.
            </div>
          ) : (
            <ul className="space-y-3">
              {recentNotifications.map((n: any) => (
                <li key={n._id} className="text-sm border-b border-zinc-100 dark:border-zinc-800 pb-3 last:border-0 last:pb-0">
                  <p className={`text-zinc-700 dark:text-zinc-300 ${!n.read ? 'font-semibold text-zinc-900 dark:text-white' : ''}`}>{n.message}</p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-zinc-400" /> Upcoming Events
            </h2>
            <Link to="/calendar" className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-0.5">
              View calendar <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {sortedUpcomingEvents.length === 0 ? (
            <div className="text-center py-10 text-sm text-zinc-400 dark:text-zinc-500">
              No upcoming events scheduled.
            </div>
          ) : (
            <ul className="space-y-3">
              {sortedUpcomingEvents.map((ev: any) => (
                <li key={ev._id} className="text-sm border-b border-zinc-100 dark:border-zinc-800 pb-3 last:border-0 last:pb-0">
                  <Link to="/calendar" className="font-semibold text-zinc-800 dark:text-zinc-100 hover:text-primary-600 dark:hover:text-primary-400 hover:underline">
                    {ev.title}
                  </Link>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                    {new Date(ev.startTime).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} · {ev.location}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
