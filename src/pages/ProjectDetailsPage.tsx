import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProject, useUpdateProjectStatus, useDeleteProject } from '../hooks/useProjects';
import { useAuthStore } from '../store/authStore';
import CreateProjectModal from '../components/CreateProjectModal';
import { Calendar, Users, Target, Banknote, Edit, Trash2, Clock, ChevronLeft } from 'lucide-react';

export default function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, hasPermission } = useAuthStore();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');

  const { data: project, isLoading } = useProject(id!);
  const updateStatusMutation = useUpdateProjectStatus();
  const deleteMutation = useDeleteProject();

  if (isLoading) return <div className="text-center py-12 text-zinc-500 dark:text-zinc-400">Loading project details...</div>;
  if (!project) return <div className="text-center py-12 text-red-500 dark:text-red-400">Project not found</div>;

  const canEdit = hasPermission('projects', 'update') && (
    user?.role?.permissions.find(p => p.resource === 'projects')?.scope === 'all' ||
    project.avenue === user?.avenue
  );

  const canDelete = hasPermission('projects', 'delete') && (
    user?.role?.permissions.find(p => p.resource === 'projects')?.scope === 'all' ||
    project.avenue === user?.avenue
  );

  const canApprove = hasPermission('projects', 'approve') && (
    user?.role?.permissions.find(p => p.resource === 'projects')?.scope === 'all' ||
    project.avenue === user?.avenue
  );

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

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/projects')} className="text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 flex items-center">
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Projects
        </button>
        <div className="flex gap-2">
          {canEdit && (
            <button onClick={() => setIsEditModalOpen(true)} className="btn-ghost py-1.5">
              <Edit className="w-4 h-4" /> Edit
            </button>
          )}
          {canDelete && (
            <button onClick={handleDelete} className="btn-ghost text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-700 dark:hover:text-red-300 py-1.5">
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          )}
        </div>
      </div>

      {/* Main Card */}
      <div className="card !p-0 overflow-hidden">
        {/* Banner */}
        <div className="bg-primary-600 px-8 py-10 text-white">
          <div className="flex justify-between items-start gap-4">
            <div>
              <span className="inline-block px-3 py-1 bg-primary-500/50 text-white rounded-full text-sm font-medium mb-4 backdrop-blur-sm">
                {project.avenue}
              </span>
              <h1 className="text-3xl font-bold tracking-tight mb-2">{project.title}</h1>
              <p className="text-primary-100 max-w-2xl">{project.description}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/20 text-center min-w-[120px]">
              <p className="text-primary-200 text-xs font-semibold uppercase tracking-wider mb-1">Status</p>
              <p className="text-lg font-bold capitalize">{project.status}</p>
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="surface-muted p-4 flex items-start gap-3">
                <Calendar className="w-5 h-5 text-zinc-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Timeline</p>
                  <p className="font-semibold text-zinc-900 dark:text-white mt-0.5">
                    {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'TBD'}
                    {' - '}
                    {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'TBD'}
                  </p>
                </div>
              </div>
              <div className="surface-muted p-4 flex items-start gap-3">
                <Target className="w-5 h-5 text-zinc-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Target Beneficiaries</p>
                  <p className="font-semibold text-zinc-900 dark:text-white mt-0.5">
                    {project.targetBeneficiaries || 'Not specified'}
                  </p>
                </div>
              </div>
            </div>

            {/* Leads & Committee */}
            <div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-primary-500" />
                Project Team
              </h3>

              <div className="mb-6">
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-3 uppercase tracking-wider">Project Leads</p>
                <div className="flex flex-wrap gap-4">
                  {project.leads?.map((lead: any) => (
                    <div key={lead._id} className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 shadow-sm">
                      <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center text-sm font-bold text-primary-700 dark:text-primary-300">
                        {lead.firstName?.[0]}{lead.lastName?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-900 dark:text-white text-sm">{lead.firstName} {lead.lastName}</p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">{lead.email}</p>
                      </div>
                    </div>
                  ))}
                  {(!project.leads || project.leads.length === 0) && <p className="text-sm text-zinc-400 dark:text-zinc-500">No leads assigned yet.</p>}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-3 uppercase tracking-wider">Committee Members</p>
                <div className="flex flex-wrap gap-2">
                  {project.committeeMembers?.map((member: any) => (
                    <div key={member._id} className="flex items-center gap-2 surface-muted rounded-full pr-3 pl-1 py-1">
                      <div className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-600 dark:text-zinc-300">
                        {member.firstName?.[0]}{member.lastName?.[0]}
                      </div>
                      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{member.firstName} {member.lastName}</span>
                    </div>
                  ))}
                  {(!project.committeeMembers || project.committeeMembers.length === 0) && <p className="text-sm text-zinc-400 dark:text-zinc-500">No committee members yet.</p>}
                </div>
              </div>
            </div>

            {/* Financials */}
            <div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                <Banknote className="w-5 h-5 text-emerald-500" />
                Financial Overview
              </h3>
              <div className="bg-emerald-50/50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-500/20 rounded-xl p-5 flex gap-8">
                <div>
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1">Estimated Budget</p>
                  <p className="text-2xl font-bold text-zinc-900 dark:text-white">Rs. {project.budget?.estimated?.toLocaleString() || '0'}</p>
                </div>
                <div className="w-px bg-emerald-200 dark:bg-emerald-500/20"></div>
                <div>
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1">Actual Expenditure</p>
                  <p className="text-2xl font-bold text-zinc-900 dark:text-white">Rs. {project.budget?.actual?.toLocaleString() || '0'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">
            {/* Approval Workflow */}
            {canApprove && ['proposed', 'approved', 'ongoing', 'completed'].includes(project.status) && (
              <div className="surface-muted p-5">
                <h3 className="font-bold text-zinc-900 dark:text-white mb-2">Workflow Actions</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">You have permission to update the status of this project.</p>

                <textarea
                  className="input-field mb-4 text-sm"
                  rows={2}
                  placeholder="Optional comment..."
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                />

                {project.status === 'proposed' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleStatusUpdate('approved')}
                      disabled={updateStatusMutation.isPending}
                      className="btn-primary flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleStatusUpdate('rejected')}
                      disabled={updateStatusMutation.isPending}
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
                      className="btn-primary flex-1 bg-secondary-600 hover:bg-secondary-700 disabled:opacity-60"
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
                      className="btn-primary flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60"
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

            {/* Status History Timeline */}
            <div>
              <h3 className="font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-zinc-400" />
                Status History
              </h3>
              <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-200 dark:before:via-zinc-800 before:to-transparent">
                {project.statusHistory?.slice().reverse().map((history: any, idx: number) => (
                  <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-5 h-5 rounded-full border border-white dark:border-zinc-950 bg-zinc-300 dark:bg-zinc-700 text-zinc-500 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow"></div>
                    <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-lg border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-zinc-900 dark:text-white text-sm capitalize">{history.status}</span>
                        <time className="text-xs font-medium text-zinc-400 dark:text-zinc-500">{new Date(history.changedAt || project.createdAt).toLocaleDateString()}</time>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">{history.comments}</p>
                      <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                        By {history.changedBy?.firstName} {history.changedBy?.lastName}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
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
