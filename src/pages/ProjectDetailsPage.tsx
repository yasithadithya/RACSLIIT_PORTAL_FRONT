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

  if (isLoading) return <div className="text-center py-12 text-slate-500">Loading project details...</div>;
  if (!project) return <div className="text-center py-12 text-red-500">Project not found</div>;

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
        <button onClick={() => navigate('/projects')} className="text-sm font-medium text-slate-500 hover:text-slate-800 flex items-center">
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Projects
        </button>
        <div className="flex gap-2">
          {canEdit && (
            <button onClick={() => setIsEditModalOpen(true)} className="btn-ghost flex items-center gap-2 py-1.5">
              <Edit className="w-4 h-4" /> Edit
            </button>
          )}
          {canDelete && (
            <button onClick={handleDelete} className="btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700 flex items-center gap-2 py-1.5">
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
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <Calendar className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-500">Timeline</p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'TBD'} 
                    {' - '} 
                    {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'TBD'}
                  </p>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <Target className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-500">Target Beneficiaries</p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {project.targetBeneficiaries || 'Not specified'}
                  </p>
                </div>
              </div>
            </div>

            {/* Leads & Committee */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-primary-500" />
                Project Team
              </h3>
              
              <div className="mb-6">
                <p className="text-sm font-medium text-slate-500 mb-3 uppercase tracking-wider">Project Leads</p>
                <div className="flex flex-wrap gap-4">
                  {project.leads?.map((lead: any) => (
                    <div key={lead._id} className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-700">
                        {lead.firstName?.[0]}{lead.lastName?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{lead.firstName} {lead.lastName}</p>
                        <p className="text-xs text-slate-500">{lead.email}</p>
                      </div>
                    </div>
                  ))}
                  {(!project.leads || project.leads.length === 0) && <p className="text-sm text-slate-400">No leads assigned yet.</p>}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-500 mb-3 uppercase tracking-wider">Committee Members</p>
                <div className="flex flex-wrap gap-2">
                  {project.committeeMembers?.map((member: any) => (
                    <div key={member._id} className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-full pr-3 pl-1 py-1">
                      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                        {member.firstName?.[0]}{member.lastName?.[0]}
                      </div>
                      <span className="text-sm font-medium text-slate-700">{member.firstName} {member.lastName}</span>
                    </div>
                  ))}
                  {(!project.committeeMembers || project.committeeMembers.length === 0) && <p className="text-sm text-slate-400">No committee members yet.</p>}
                </div>
              </div>
            </div>

            {/* Financials */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Banknote className="w-5 h-5 text-emerald-500" />
                Financial Overview
              </h3>
              <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-5 flex gap-8">
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-1">Estimated Budget</p>
                  <p className="text-2xl font-bold text-slate-900">Rs. {project.budget?.estimated?.toLocaleString() || '0'}</p>
                </div>
                <div className="w-px bg-emerald-200"></div>
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-1">Actual Expenditure</p>
                  <p className="text-2xl font-bold text-slate-900">Rs. {project.budget?.actual?.toLocaleString() || '0'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">
            {/* Approval Workflow */}
            {canApprove && (project.status === 'proposed' || project.status === 'approved') && (
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-2">Workflow Actions</h3>
                <p className="text-sm text-slate-500 mb-4">You have permission to update the status of this project.</p>
                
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
                      className="btn-primary flex-1 bg-emerald-600 hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                    <button 
                      onClick={() => handleStatusUpdate('reported')} // Using 'reported' as rejected/cancelled for now, or we can add 'rejected' to schema
                      disabled={updateStatusMutation.isPending}
                      className="btn-primary flex-1 bg-red-600 hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {project.status === 'approved' && (
                  <button 
                    onClick={() => handleStatusUpdate('ongoing')}
                    disabled={updateStatusMutation.isPending}
                    className="btn-primary w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Mark as Ongoing
                  </button>
                )}
              </div>
            )}

            {/* Status History Timeline */}
            <div>
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-slate-400" />
                Status History
              </h3>
              <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                {project.statusHistory?.slice().reverse().map((history: any, idx: number) => (
                  <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-5 h-5 rounded-full border border-white bg-slate-300 text-slate-500 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow"></div>
                    <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-lg border border-slate-100 bg-white shadow-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-900 text-sm capitalize">{history.status}</span>
                        <time className="text-xs font-medium text-slate-400">{new Date(history.changedAt || project.createdAt).toLocaleDateString()}</time>
                      </div>
                      <p className="text-xs text-slate-500 mb-2">{history.comments}</p>
                      <div className="text-xs font-medium text-slate-600 flex items-center gap-1">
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
