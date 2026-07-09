import { useState } from 'react';
import { useMyActionItems, useUpdateActionItemStatus } from '../hooks/useMinutes';
import { CheckSquare, AlertTriangle, Search, Filter } from 'lucide-react';

export default function ActionItemsDashboard() {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: actionItems, isLoading } = useMyActionItems();
  const updateStatusMutation = useUpdateActionItemStatus();

  if (isLoading) return <div className="p-8 text-center text-zinc-500 dark:text-zinc-400">Loading your tasks...</div>;

  const now = new Date();

  // Filter logic
  const filteredItems = (actionItems || []).filter((item: any) => {
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesSearch = item.task.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.eventId?.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const updateStatus = (minuteId: string, actionItemId: string, newStatus: string) => {
    updateStatusMutation.mutate({ minuteId, actionItemId, status: newStatus });
  };

  const pendingItems = (actionItems || []).filter((i: any) => i.status !== 'done').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">My Action Items</h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">Manage and track tasks assigned to you during meetings.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="card border-primary-100 dark:border-primary-500/20 bg-primary-50 dark:bg-primary-500/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-500/15 flex items-center justify-center">
              <CheckSquare className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-primary-800 dark:text-primary-300 font-medium">Pending Tasks</p>
              <h2 className="text-3xl font-bold text-primary-700 dark:text-primary-300 tracking-tight">{pendingItems}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
            <input
              className="input-field pl-9"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-zinc-400" />
            <select
              className="input-field w-full sm:w-auto"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left border-collapse">
            <thead className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Task</th>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Source Event</th>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
              {filteredItems.map((item: any) => {
                const dueDate = new Date(item.dueDate);
                const isOverdue = dueDate < now && item.status !== 'done';

                return (
                  <tr key={item._id} className={`hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors ${isOverdue ? 'bg-red-50/30 dark:bg-red-500/5' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-white">{item.task}</div>
                      {isOverdue && (
                        <div className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                          <AlertTriangle className="w-3 h-3" /> Overdue
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-zinc-700 dark:text-zinc-300">{item.eventId?.title || 'Unknown Event'}</div>
                      <div className="text-xs text-zinc-400 dark:text-zinc-500 capitalize">{item.eventId?.avenue || 'General'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`text-sm ${isOverdue ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-zinc-600 dark:text-zinc-400'}`}>
                        {dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                        item.status === 'done' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400' :
                        item.status === 'in-progress' ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400' :
                        'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          item.status === 'done' ? 'bg-emerald-600 dark:bg-emerald-400' :
                          item.status === 'in-progress' ? 'bg-amber-600 dark:bg-amber-400' :
                          'bg-zinc-600 dark:bg-zinc-400'
                        }`}></span>
                        {item.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        className="input-field text-sm px-3 py-1.5 font-medium"
                        value={item.status}
                        onChange={(e) => updateStatus(item.minuteId, item._id, e.target.value)}
                        disabled={updateStatusMutation.isPending}
                      >
                        <option value="open">Open</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-zinc-500 dark:text-zinc-400">
                    <div className="flex flex-col items-center">
                      <CheckSquare className="w-8 h-8 mb-3 text-zinc-300 dark:text-zinc-700" />
                      <p>You have no action items matching this criteria! 🎉</p>
                    </div>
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
