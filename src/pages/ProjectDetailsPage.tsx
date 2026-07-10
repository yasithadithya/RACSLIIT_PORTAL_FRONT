import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useProject, useUpdateProjectStatus, useDeleteProject, useApproveProject, useRejectProject } from '../hooks/useProjects';
import { useAuthStore } from '../store/authStore';
import CreateProjectModal from '../components/CreateProjectModal';
import { Calendar, Users, Target, Banknote, Edit, Trash2, Clock, ChevronRight, Mail, FileText } from 'lucide-react';

// Roles allowed to accept or reject a project proposal.
const APPROVER_ROLES = ['Admin', 'President', 'Vice President', 'Secretary', 'Treasurer'];

export default function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, hasPermission, hasRole } = useAuthStore();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');
  const [budgetLink, setBudgetLink] = useState('');

  const { data: project, isLoading } = useProject(id!);
  const updateStatusMutation = useUpdateProjectStatus();
  const approveMutation = useApproveProject();
  const rejectMutation = useRejectProject();
  const deleteMutation = useDeleteProject();

  if (isLoading) return <div className="text-center py-12 text-slate-500 dark:text-zinc-400">Loading project details...</div>;
  if (!project) return <div className="text-center py-12 text-red-500 dark:text-red-400">Project not found</div>;

  const canEdit = hasPermission('projects', 'update') && (
    user?.role?.permissions.find(p => p.resource === 'projects')?.scope === 'all' ||
    project.avenue === user?.avenue
  );

  const canDelete = hasPermission('projects', 'delete') && (
    user?.role?.permissions.find(p => p.resource === 'projects')?.scope === 'all' ||
    project.avenue === user?.avenue
  );

  // Accepting/rejecting a proposal is officer-only. Advancing an already-approved
  // project through its lifecycle stays permission + avenue scoped.
  const canApproveProposal = hasRole(...APPROVER_ROLES);
  const canManageLifecycle = hasPermission('projects', 'approve') && (
    user?.role?.permissions.find(p => p.resource === 'projects')?.scope === 'all' ||
    project.avenue === user?.avenue
  );

  const effectiveBudgetLink = budgetLink || project.budgetProposalUrl || '';
  const approvePending = approveMutation.isPending || rejectMutation.isPending;

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      deleteMutation.mutate(project._id, {
        onSuccess: () => navigate('/projects')
      });
    }
  };

  const handleStatusUpdate = (status: string) => {
    updateStatusMutation.mutate({ id: project._id, status, comments: approvalComment });
  };

  const handleApprove = () => {
    approveMutation.mutate({
      id: project._id,
      budgetProposalUrl: budgetLink || undefined,
      comments: approvalComment || undefined,
    });
  };

  const handleReject = () => {
    rejectMutation.mutate({ id: project._id, comments: approvalComment || undefined });
  };

  const getBadgeClass = (status: string) => {
    switch (status) {
      case 'approved': return 'badge-approved';
      case 'proposed': return 'badge-proposed';
      case 'ongoing': return 'badge-ongoing';
      case 'completed': return 'badge-completed';
      case 'reported': return 'badge-brand';
      case 'rejected': return 'badge-danger';
      case 'cancelled': return 'badge-danger';
      default: return 'badge-neutral';
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-zinc-400">
        <Link to="/projects" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Projects</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-900 dark:text-white">{project.title}</span>
      </nav>

      {/* Project Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="badge-neutral">{project.avenue}</span>
            <span className={getBadgeClass(project.status)}>{project.status.toUpperCase()}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{project.title}</h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {canEdit && (
            <button onClick={() => setIsEditModalOpen(true)} className="btn-secondary">
              <Edit className="w-4 h-4" /> Edit Project
            </button>
          )}
          {canDelete && (
            <button onClick={handleDelete} className="btn-danger">
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          )}
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-secondary-50 dark:bg-secondary-500/10 flex items-center justify-center text-secondary-600 dark:text-secondary-400 shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Timeline</p>
            <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
              {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'TBD'}
              {' – '}
              {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'TBD'}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-secondary-50 dark:bg-secondary-500/10 flex items-center justify-center text-secondary-600 dark:text-secondary-400 shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Team Size</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {(project.leads?.length || 0) + (project.committeeMembers?.length || 0)}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-secondary-50 dark:bg-secondary-500/10 flex items-center justify-center text-secondary-600 dark:text-secondary-400 shrink-0">
            <Banknote className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Budget Spent</p>
            <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
              Rs. {project.budget?.actual?.toLocaleString() || '0'}
              <span className="text-slate-400 dark:text-zinc-500 text-sm font-normal"> / {project.budget?.estimated?.toLocaleString() || '0'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Content (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Description */}
          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Project Description</h3>
            <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">{project.description}</p>
          </div>

          {/* Target Beneficiaries */}
          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
              Target Beneficiaries
            </h3>
            <p className="text-slate-600 dark:text-zinc-400">{project.targetBeneficiaries || 'Not specified'}</p>
          </div>

          {/* Committee Members */}
          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
              Committee Members
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.committeeMembers?.map((member: any) => (
                <div key={member._id} className="flex items-center gap-2 surface-muted rounded-full pr-3 pl-1 py-1">
                  <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-zinc-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-zinc-300">
                    {member.firstName?.[0]}{member.lastName?.[0]}
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-zinc-300">{member.firstName} {member.lastName}</span>
                </div>
              ))}
              {(!project.committeeMembers || project.committeeMembers.length === 0) && <p className="text-sm text-slate-400 dark:text-zinc-500">No committee members yet.</p>}
            </div>
          </div>

          {/* Financials */}
          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Banknote className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
              Financial Overview
            </h3>
            <div className="flex gap-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1">Estimated Budget</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">Rs. {project.budget?.estimated?.toLocaleString() || '0'}</p>
              </div>
              <div className="w-px bg-slate-200 dark:bg-zinc-800" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1">Actual Expenditure</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">Rs. {project.budget?.actual?.toLocaleString() || '0'}</p>
              </div>
            </div>
            {project.budgetProposalUrl && (
              <a
                href={project.budgetProposalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-secondary-600 dark:text-secondary-400 hover:underline"
              >
                <FileText className="w-4 h-4" /> View proposed budget attachment
              </a>
            )}
          </div>
        </div>

        {/* Sidebar (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Workflow Actions */}
          {((project.status === 'proposed' && canApproveProposal) ||
            (['approved', 'ongoing', 'completed'].includes(project.status) && canManageLifecycle)) && (
            <div className="surface-muted p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Workflow Actions</h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mb-4">
                {project.status === 'proposed'
                  ? 'Review this proposal. A budget attachment link is required to approve.'
                  : 'You have permission to update the status of this project.'}
              </p>

              {project.status === 'proposed' && (
                <div className="mb-4">
                  <label className="input-label">Proposed Budget Attachment Link *</label>
                  <input
                    type="text"
                    className="input-field text-sm"
                    placeholder="https://drive.google.com/..."
                    value={effectiveBudgetLink}
                    onChange={(e) => setBudgetLink(e.target.value)}
                  />
                  {!effectiveBudgetLink && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">Add a budget link before approving.</p>
                  )}
                </div>
              )}

              <textarea
                className="input-field mb-4 text-sm"
                rows={2}
                placeholder="Optional comment..."
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
              />

              {(approveMutation.error || rejectMutation.error) && (
                <div className="p-2.5 mb-3 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg">
                  {((approveMutation.error || rejectMutation.error) as any)?.response?.data?.message || 'Action failed'}
                </div>
              )}

              {project.status === 'proposed' && (
                <div className="flex gap-2">
                  <button
                    onClick={handleApprove}
                    disabled={approvePending || !effectiveBudgetLink}
                    className="btn-primary flex-1 disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={approvePending}
                    className="btn-danger flex-1"
                  >
                    Reject
                  </button>
                </div>
              )}

              {project.status === 'approved' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStatusUpdate('ongoing')}
                    disabled={updateStatusMutation.isPending}
                    className="btn-secondary flex-1 disabled:opacity-60"
                  >
                    Mark as Ongoing
                  </button>
                  <button
                    onClick={() => handleStatusUpdate('cancelled')}
                    disabled={updateStatusMutation.isPending}
                    className="btn-danger flex-1"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {project.status === 'ongoing' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStatusUpdate('completed')}
                    disabled={updateStatusMutation.isPending}
                    className="btn-primary flex-1 disabled:opacity-60"
                  >
                    Mark as Completed
                  </button>
                  <button
                    onClick={() => handleStatusUpdate('cancelled')}
                    disabled={updateStatusMutation.isPending}
                    className="btn-danger flex-1"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {project.status === 'completed' && (
                <button
                  onClick={() => handleStatusUpdate('reported')}
                  disabled={updateStatusMutation.isPending}
                  className="btn-primary w-full disabled:opacity-60"
                >
                  Mark as Reported
                </button>
              )}
            </div>
          )}

          {/* Project Leads */}
          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Project Leads</h3>
            <div className="flex flex-col gap-4">
              {project.leads?.map((lead: any) => (
                <div key={lead._id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary-50 dark:bg-secondary-500/20 flex items-center justify-center text-sm font-bold text-secondary-700 dark:text-secondary-300 shrink-0">
                    {lead.firstName?.[0]}{lead.lastName?.[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 dark:text-white text-sm truncate">{lead.firstName} {lead.lastName}</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">{lead.email}</p>
                  </div>
                  <a href={`mailto:${lead.email}`} className="text-secondary-600 dark:text-secondary-400 hover:bg-slate-100 dark:hover:bg-zinc-800 p-1.5 rounded-full transition-colors shrink-0">
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              ))}
              {(!project.leads || project.leads.length === 0) && <p className="text-sm text-slate-400 dark:text-zinc-500">No leads assigned yet.</p>}
            </div>
          </div>

          {/* Status History */}
          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-400" />
              Status History
            </h3>
            <div className="flex flex-col gap-4">
              {project.statusHistory?.slice().reverse().map((history: any, idx: number) => (
                <div key={idx} className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-zinc-800 last:border-0 last:pb-0">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white text-sm capitalize">{history.status}</span>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{history.comments}</p>
                    <p className="text-xs font-medium text-slate-400 dark:text-zinc-500 mt-1">
                      By {history.changedBy?.firstName} {history.changedBy?.lastName}
                    </p>
                  </div>
                  <time className="text-xs font-medium text-slate-400 dark:text-zinc-500 whitespace-nowrap">{new Date(history.changedAt || project.createdAt).toLocaleDateString()}</time>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <CreateProjectModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        projectToEdit={project}
      />
    </div>
  );
}
