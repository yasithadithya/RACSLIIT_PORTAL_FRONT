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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Minutes Archive</h1>
          <p className="text-slate-500 mt-1">Search and review meeting minutes across all club events.</p>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg bg-white text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" 
              placeholder="Search by keyword, event title, or decisions..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 flex-1 md:flex-none">
              <Filter className="w-4 h-4 text-slate-400" />
              <select 
                className="w-full border border-slate-200 rounded-lg text-sm px-3 py-2 bg-white focus:outline-none focus:border-primary-500"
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
              className="w-full md:w-auto border border-slate-200 rounded-lg text-sm px-3 py-2 bg-white focus:outline-none focus:border-primary-500"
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
          <div className="p-12 text-center text-slate-500">Loading minutes archive...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Event</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 bg-white">
                {minutes.map((minute: any) => (
                  <tr key={minute._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{minute.eventId?.title}</div>
                          <div className="text-xs text-slate-500">{minute.eventId?.avenue || 'General'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-700">
                        {new Date(minute.eventId?.startTime).toLocaleDateString(undefined, {
                          weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        minute.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                        minute.status === 'pending_approval' ? 'bg-amber-100 text-amber-800' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {minute.status === 'approved' && <CheckCircle className="w-3.5 h-3.5" />}
                        {minute.status === 'pending_approval' && <Clock className="w-3.5 h-3.5" />}
                        {minute.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-600">
                        <span className="font-semibold">{minute.actionItems?.length || 0}</span> Action Items
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        to={`/events/${minute.eventId?._id}/minutes`}
                        className="text-primary-600 hover:text-primary-700 font-semibold text-sm hover:underline"
                      >
                        Read Document &rarr;
                      </Link>
                      {canUpdate && minute.status !== 'approved' && (
                        <div className="mt-1">
                          <Link 
                            to={`/events/${minute.eventId?._id}/minutes/edit`}
                            className="text-slate-500 hover:text-slate-700 text-xs hover:underline"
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
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      <div className="flex flex-col items-center">
                        <Search className="w-8 h-8 mb-3 text-slate-300" />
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
