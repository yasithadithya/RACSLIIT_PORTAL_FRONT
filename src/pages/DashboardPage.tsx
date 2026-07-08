import { useAuthStore } from '../store/authStore';
import { LayoutDashboard, Activity, CheckSquare } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back, {user?.firstName}. Here's what's happening today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card flex items-center p-6">
          <div className="p-3 rounded-full bg-primary-100 text-primary-600 mr-4">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Current Status</p>
            <p className="text-2xl font-semibold text-slate-900 capitalize">{user?.status || 'Active'}</p>
          </div>
        </div>

        <div className="card flex items-center p-6">
          <div className="p-3 rounded-full bg-secondary-100 text-secondary-600 mr-4">
            <LayoutDashboard className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Active Projects</p>
            <p className="text-2xl font-semibold text-slate-900">0</p>
          </div>
        </div>

        <div className="card flex items-center p-6">
          <div className="p-3 rounded-full bg-slate-100 text-slate-600 mr-4">
            <CheckSquare className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Pending Tasks</p>
            <p className="text-2xl font-semibold text-slate-900">0</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Activity</h2>
          <div className="text-center py-8 text-slate-500">
            No recent activity to show.
          </div>
        </div>
        
        <div className="card">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Upcoming Events</h2>
          <div className="text-center py-8 text-slate-500">
            No upcoming events scheduled.
          </div>
        </div>
      </div>
    </div>
  );
}
