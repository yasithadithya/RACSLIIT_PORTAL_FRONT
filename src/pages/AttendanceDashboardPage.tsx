import { useState } from 'react';
import { useAttendanceSummary } from '../hooks/useAttendance';
import { Download, Search, AlertCircle, CheckCircle, Clock } from 'lucide-react';

export default function AttendanceDashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const { data, isLoading } = useAttendanceSummary();

  if (isLoading) return <div className="p-8 text-center text-zinc-500 dark:text-zinc-400">Loading attendance data...</div>;

  const summary = data?.memberStats || [];
  const totalEvents = data?.totalEvents || 0;

  // Filter by search
  const filteredSummary = summary.filter((stat: any) =>
    `${stat.user?.firstName} ${stat.user?.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stat.user?.sliitIndex?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const exportCSV = () => {
    if (!summary.length) return;
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Index,First Name,Last Name,Avenue,Attended Events,Total Events,Percentage\n"
      + summary.map((s: any) => `${s.user.sliitIndex},${s.user.firstName},${s.user.lastName},${s.user.avenue || 'N/A'},${s.attendedCount},${totalEvents},${s.percentage}%`).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `club_attendance_summary.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const membersBelowThreshold = summary.filter((s: any) => s.percentage < 50);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Attendance Overview</h1>
          <p className="text-slate-500 dark:text-zinc-400 mt-1">Track club-wide member participation across all events.</p>
        </div>
        <button onClick={exportCSV} className="btn-primary">
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-primary-600 text-white rounded-lg p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-primary-100 font-medium">Total Past Events</p>
              <h2 className="text-3xl font-bold tracking-tight">{totalEvents}</h2>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
              <Clock className="w-6 h-6 text-slate-600 dark:text-zinc-300" />
            </div>
            <div>
              <p className="text-slate-500 dark:text-zinc-400 font-medium">Average Attendance</p>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                {summary.length > 0 ? Math.round(summary.reduce((acc: number, curr: any) => acc + curr.percentage, 0) / summary.length) : 0}%
              </h2>
            </div>
          </div>
        </div>

        <div className="border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/5 rounded-lg p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-500/15 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-red-800 dark:text-red-400 font-medium">Below Threshold (&lt;50%)</p>
              <h2 className="text-3xl font-bold text-red-700 dark:text-red-400 tracking-tight">{membersBelowThreshold.length} Members</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/60 flex justify-between items-center">
          <h3 className="font-semibold text-slate-900 dark:text-white">Member Attendance Stats</h3>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              className="input-field pl-9"
              placeholder="Search members..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-100 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800">
              <tr>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Member</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Index</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Avenue</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider text-center">Events Attended</th>
                <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
              {filteredSummary.map((stat: any) => (
                <tr key={stat.user._id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors">
                  <td className="py-4 px-6 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-zinc-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-zinc-300">
                      {stat.user.firstName?.[0]}{stat.user.lastName?.[0]}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">{stat.user.firstName} {stat.user.lastName}</div>
                      <div className="text-xs text-slate-500 dark:text-zinc-400">{stat.user.email}</div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-500 dark:text-zinc-400 font-mono">{stat.user.sliitIndex}</td>
                  <td className="py-4 px-6 text-sm text-slate-500 dark:text-zinc-400">{stat.user.avenue || 'N/A'}</td>
                  <td className="py-4 px-6 text-sm text-slate-900 dark:text-white font-medium text-center">
                    {stat.attendedCount} <span className="text-slate-400 dark:text-zinc-500">/ {totalEvents}</span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-slate-100 dark:bg-zinc-800 rounded-full h-2">
                        <div
                          className={`h-full rounded-full ${stat.percentage >= 75 ? 'bg-emerald-500' : stat.percentage >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${Math.min(stat.percentage, 100)}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-bold ${stat.percentage >= 75 ? 'text-emerald-700 dark:text-emerald-400' : stat.percentage >= 50 ? 'text-amber-700 dark:text-amber-400' : 'text-red-700 dark:text-red-400'}`}>
                        {stat.percentage}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSummary.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 dark:text-zinc-400">
                    No members found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
