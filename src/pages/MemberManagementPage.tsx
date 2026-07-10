import { useState } from 'react';
import { useUsers, usePendingUsers, useApproveUser, useRejectUser, useRoles } from '../hooks/useAuth';
import { Users, UserCheck, UserX, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

const AVENUES = [
  'Community Service',
  'International Service',
  'Professional Development',
  'Club Service',
  'Youth Service',
  'Public Relations',
  'Membership',
];

export default function MemberManagementPage() {
  const [activeTab, setActiveTab] = useState<'pending' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  // Approval modal state
  const [approvalModal, setApprovalModal] = useState<{ userId: string; name: string } | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [selectedAvenue, setSelectedAvenue] = useState('');

  // Queries
  const pendingQuery = usePendingUsers();
  const usersQuery = useUsers({
    page,
    limit: 20,
    status: statusFilter || undefined,
    search: searchQuery || undefined,
  });
  const rolesQuery = useRoles();
  const approveMutation = useApproveUser();
  const rejectMutation = useRejectUser();

  const handleApprove = () => {
    if (!approvalModal || !selectedRoleId) return;
    approveMutation.mutate(
      { id: approvalModal.userId, roleId: selectedRoleId, avenue: selectedAvenue || undefined },
      {
        onSuccess: () => {
          setApprovalModal(null);
          setSelectedRoleId('');
          setSelectedAvenue('');
        },
      }
    );
  };

  const handleReject = (userId: string) => {
    if (confirm('Are you sure you want to reject this member?')) {
      rejectMutation.mutate(userId);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
      active: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
      alumni: 'bg-secondary-50 text-secondary-700 dark:bg-secondary-500/15 dark:text-secondary-400',
      rejected: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400',
    };
    const dot: Record<string, string> = {
      pending: 'bg-amber-500', active: 'bg-emerald-500', alumni: 'bg-secondary-500', rejected: 'bg-red-500',
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${styles[status] || 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dot[status] || 'bg-slate-400'}`} />
        {status}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            Members Directory
            {pendingQuery.data?.length > 0 && (
              <span className="inline-flex items-center justify-center px-2.5 py-1 text-xs font-bold text-white bg-primary-600 rounded-full">
                {pendingQuery.data.length} Pending Approvals
              </span>
            )}
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Manage club membership, roles, and view academic affiliations.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-zinc-800 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
            activeTab === 'pending'
              ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <span className="flex items-center gap-2">
            Pending Approval
            {pendingQuery.data?.length > 0 && (
              <span className="bg-primary-600 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {pendingQuery.data.length}
              </span>
            )}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
            activeTab === 'all'
              ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          All Members
        </button>
      </div>

      {/* Pending Tab */}
      {activeTab === 'pending' && (
        <div className="card">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            Pending Registrations
          </h2>

          {pendingQuery.isLoading ? (
            <div className="text-center py-8 text-slate-400 dark:text-zinc-500">Loading…</div>
          ) : !pendingQuery.data?.length ? (
            <div className="text-center py-12 text-slate-400 dark:text-zinc-500">
              <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No pending registrations</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {pendingQuery.data.map((user: any) => (
                <div key={user._id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-400 flex items-center justify-center text-sm font-bold">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{user.firstName} {user.lastName}</p>
                      <p className="text-sm text-slate-500 dark:text-zinc-400">{user.email}</p>
                      <div className="flex gap-3 text-xs text-slate-400 dark:text-zinc-500 mt-1">
                        <span>{user.sliitIndex}</span>
                        <span>•</span>
                        <span>{user.faculty}</span>
                        <span>•</span>
                        <span>Batch {user.batchYear}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setApprovalModal({ userId: user._id, name: `${user.firstName} ${user.lastName}` })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors"
                    >
                      <UserCheck className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(user._id)}
                      disabled={rejectMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
                    >
                      <UserX className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* All Members Tab */}
      {activeTab === 'all' && (
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                id="member-search"
                type="text"
                placeholder="Search members…"
                className="input-field pl-9"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <select
                id="status-filter"
                className="input-field pl-9 pr-8 appearance-none"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="alumni">Alumni</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {usersQuery.isLoading ? (
            <div className="text-center py-8 text-slate-400 dark:text-zinc-500">Loading…</div>
          ) : !usersQuery.data?.data?.length ? (
            <div className="text-center py-12 text-slate-400 dark:text-zinc-500">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No members found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto -mx-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-zinc-800/60 border-y border-slate-200 dark:border-zinc-800">
                      <th className="text-left py-3 px-6 font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-zinc-400">Member</th>
                      <th className="text-left py-3 px-6 font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-zinc-400">Index</th>
                      <th className="text-left py-3 px-6 font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-zinc-400">Faculty</th>
                      <th className="text-left py-3 px-6 font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-zinc-400">Role</th>
                      <th className="text-left py-3 px-6 font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-zinc-400">Avenue</th>
                      <th className="text-left py-3 px-6 font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-zinc-400">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                    {usersQuery.data.data.map((user: any) => (
                      <tr key={user._id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors">
                        <td className="py-3 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-secondary-50 dark:bg-secondary-500/15 text-secondary-700 dark:text-secondary-400 flex items-center justify-center text-xs font-bold">
                              {user.firstName?.[0]}{user.lastName?.[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">{user.firstName} {user.lastName}</p>
                              <p className="text-xs text-slate-400 dark:text-zinc-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-6 text-slate-600 dark:text-zinc-400 font-mono text-xs">{user.sliitIndex}</td>
                        <td className="py-3 px-6 text-slate-600 dark:text-zinc-400">{user.faculty}</td>
                        <td className="py-3 px-6 text-slate-600 dark:text-zinc-400">{user.roleId?.name || '—'}</td>
                        <td className="py-3 px-6 text-slate-600 dark:text-zinc-400">{user.avenue || '—'}</td>
                        <td className="py-3 px-6">
                          {getStatusBadge(user.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {usersQuery.data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800">
                  <p className="text-sm text-slate-500 dark:text-zinc-400">
                    Page {usersQuery.data.pagination.page} of {usersQuery.data.pagination.totalPages} ({usersQuery.data.pagination.total} total)
                  </p>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="btn-icon disabled:opacity-30"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPage((p) => p + 1)}
                      disabled={page >= usersQuery.data.pagination.totalPages}
                      className="btn-icon disabled:opacity-30"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Approval Modal */}
      {approvalModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Approve Member</h3>
            <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
              Assign a role and avenue for <strong>{approvalModal.name}</strong>
            </p>

            <div className="space-y-4">
              <div>
                <label className="input-label">Role *</label>
                <select
                  id="approval-role"
                  className="input-field"
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                >
                  <option value="">Select a role…</option>
                  {rolesQuery.data?.filter((r: any) => !['Admin', 'Prospective member'].includes(r.name)).map((role: any) => (
                    <option key={role._id} value={role._id}>{role.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="input-label">Avenue (optional)</label>
                <select
                  id="approval-avenue"
                  className="input-field"
                  value={selectedAvenue}
                  onChange={(e) => setSelectedAvenue(e.target.value)}
                >
                  <option value="">No avenue</option>
                  {AVENUES.map((av) => (
                    <option key={av} value={av}>{av}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setApprovalModal(null); setSelectedRoleId(''); setSelectedAvenue(''); }}
                className="btn-ghost flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                disabled={!selectedRoleId || approveMutation.isPending}
                className="btn-primary flex-1"
              >
                {approveMutation.isPending ? 'Approving…' : 'Approve'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
