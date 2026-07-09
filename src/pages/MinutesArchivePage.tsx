import { useState } from 'react';
import { useMinutesArchive } from '../hooks/useMinutes';
import { Search, Filter, FileText, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function MinutesArchivePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [avenueFilter, setAvenueFilter] = useState('');

  const { data, isLoading } = useMinutesArchive({
    search: searchQuery || undefined,
    status: statusFilter || undefined,
    avenue: avenueFilter || undefined,
    limit: 50 // simplistic pagination for now
  });

  const minutes = data?.data || [];
  const { hasPermission } = useAuthStore();
  const canUpdate = hasPermission('minutes', 'update');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Minutes Archive</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Search and review meeting minutes across all club events.</p>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
            <input
              className="input-field pl-9"
              placeholder="Search by keyword, event title, or decisions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 flex-1 md:flex-none">
              <Filter className="w-4 h-4 text-zinc-400" />
              <select
                className="input-field"
                value={avenueFilter}
                onChange={(e) => setAvenueFilter(e.target.value)}
              >
                <option value="">All Avenues</option>
                <option value="Club Service">Club Service</option>
                <option value="Community Service">Community Service</option>
                <option value="Professional Development">Professional Development</option>
                <option value="International Service">International Service</option>
              </select>
            </div>
            <select
              className="input-field w-full md:w-auto"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending_approval">Pending Approval</option>
              <option value="draft">Drafts</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-zinc-500 dark:text-zinc-400">Loading minutes archive...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Event</th>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Actions</th>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
                {minutes.map((minute: any) => (
                  <tr key={minute._id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-primary-400">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-zinc-900 dark:text-white">{minute.eventId?.title}</div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400">{minute.eventId?.avenue || 'General'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-zinc-700 dark:text-zinc-300">
                        {new Date(minute.eventId?.startTime).toLocaleDateString(undefined, {
                          weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        minute.status === 'approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400' :
                        minute.status === 'pending_approval' ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400' :
                        'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}>
                        {minute.status === 'approved' && <CheckCircle className="w-3.5 h-3.5" />}
                        {minute.status === 'pending_approval' && <Clock className="w-3.5 h-3.5" />}
                        {minute.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-zinc-600 dark:text-zinc-400">
                        <span className="font-semibold">{minute.actionItems?.length || 0}</span> Action Items
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/events/${minute.eventId?._id}/minutes`}
                        className="text-primary-600 dark:text-primary-400 font-semibold text-sm hover:underline"
                      >
                        Read Document &rarr;
                      </Link>
                      {canUpdate && minute.status !== 'approved' && (
                        <div className="mt-1">
                          <Link
                            to={`/events/${minute.eventId?._id}/minutes/edit`}
                            className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 text-xs hover:underline"
                          >
                            Edit Draft
                          </Link>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {minutes.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-zinc-500 dark:text-zinc-400">
                      <div className="flex flex-col items-center">
                        <Search className="w-8 h-8 mb-3 text-zinc-300 dark:text-zinc-700" />
                        <p>No minutes found matching your criteria.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
