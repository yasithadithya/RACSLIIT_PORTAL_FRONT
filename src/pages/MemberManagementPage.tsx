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
      pending: 'bg-amber-100 text-amber-800',
      active: 'bg-emerald-100 text-emerald-800',
      alumni: 'bg-blue-100 text-blue-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-800'}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Members</h1>
          <p className="text-slate-500 mt-1">Manage club member registrations and roles</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'pending'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="flex items-center gap-2">
            Pending Approval
            {pendingQuery.data?.length > 0 && (
              <span className="bg-primary-500 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {pendingQuery.data.length}
              </span>
            )}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'all'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Members
        </button>
      </div>

      {/* Pending Tab */}
      {activeTab === 'pending' && (
        <div className="card">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-500" />
            Pending Registrations
          </h2>

          {pendingQuery.isLoading ? (
            <div className="text-center py-8 text-slate-400">Loading…</div>
          ) : !pendingQuery.data?.length ? (
            <div className="text-center py-12 text-slate-400">
              <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No pending registrations</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingQuery.data.map((user: any) => (
                <div key={user._id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-sm font-bold">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{user.firstName} {user.lastName}</p>
                      <p className="text-sm text-slate-500">{user.email}</p>
                      <div className="flex gap-3 text-xs text-slate-400 mt-1">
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                    >
                      <UserCheck className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(user._id)}
                      disabled={rejectMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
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
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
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
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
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
            <div className="text-center py-8 text-slate-400">Loading…</div>
          ) : !usersQuery.data?.data?.length ? (
            <div className="text-center py-12 text-slate-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No members found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Member</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Index</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Faculty</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Role</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Avenue</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersQuery.data.data.map((user: any) => (
                      <tr key={user._id} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-secondary-100 text-secondary-600 flex items-center justify-center text-xs font-bold">
                              {user.firstName?.[0]}{user.lastName?.[0]}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{user.firstName} {user.lastName}</p>
                              <p className="text-xs text-slate-400">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{user.sliitIndex}</td>
                        <td className="py-3 px-4 text-slate-600">{user.faculty}</td>
                        <td className="py-3 px-4 text-slate-600">{user.roleId?.name || '—'}</td>
                        <td className="py-3 px-4 text-slate-600">{user.avenue || '—'}</td>
                        <td className="py-3 px-4">
                          <span className={getStatusBadge(user.status)}>{user.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {usersQuery.data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                  <p className="text-sm text-slate-500">
                    Page {usersQuery.data.pagination.page} of {usersQuery.data.pagination.totalPages} ({usersQuery.data.pagination.total} total)
                  </p>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPage((p) => p + 1)}
                      disabled={page >= usersQuery.data.pagination.totalPages}
                      className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30"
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
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-1">Approve Member</h3>
            <p className="text-sm text-slate-500 mb-6">
              Assign a role and avenue for <strong>{approvalModal.name}</strong>
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Role *</label>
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
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Avenue (optional)</label>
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
                className="btn-primary flex-1 disabled:opacity-60"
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
