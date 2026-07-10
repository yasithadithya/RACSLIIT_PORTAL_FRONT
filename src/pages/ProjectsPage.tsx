import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects';
import { useAuthStore } from '../store/authStore';
import CreateProjectModal from '../components/CreateProjectModal';
import { Plus, Search, ChevronLeft, ChevronRight, FolderKanban, MoreVertical } from 'lucide-react';

const AVENUES = [
  'Community Service',
  'Club Service',
  'Professional Development',
  'International Service',
  'Youth Service',
  'Public Relations',
  'Membership',
];

export default function ProjectsPage() {
  const { user } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [avenueFilter, setAvenueFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  // If user is a Director, they might only be able to create in their own avenue
  const defaultAvenue = user?.role?.permissions.find(p => p.resource === 'projects')?.scope === 'avenue'
    ? user.avenue
    : '';

  const { data, isLoading } = useProjects({
    page,
    limit: 12,
    search: searchQuery || undefined,
    avenue: defaultAvenue || avenueFilter || undefined,
    status: statusFilter || undefined,
  });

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

  const formatDate = (d?: string) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '—';

  // Any authenticated (active) member can propose a project; approval is what's restricted.
  const canCreate = true;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-1">Projects</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Manage and track all club initiatives and avenues.</p>
        </div>
        {canCreate && (
          <button onClick={() => setIsModalOpen(true)} className="btn-primary w-fit">
            <Plus className="h-4 w-4" />
            Create New Project
          </button>
        )}
      </div>

      {/* Filters & Controls */}
      <div className="card p-4 flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setAvenueFilter(''); setPage(1); }}
            className={`px-4 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
              !avenueFilter
                ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300'
                : 'border-slate-300 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'
            }`}
          >
            All Avenues
          </button>
          {!defaultAvenue && AVENUES.map(av => (
            <button
              key={av}
              onClick={() => { setAvenueFilter(av); setPage(1); }}
              className={`px-4 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
                avenueFilter === av
                  ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300'
                  : 'border-slate-300 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'
              }`}
            >
              {av}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search projects..."
              className="input-field pl-9"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            />
          </div>
          <select
            className="input-field w-auto"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="proposed">Proposed</option>
            <option value="approved">Approved</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="reported">Reported</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-500 dark:text-zinc-400">Loading projects...</div>
      ) : !data?.data?.length ? (
        <div className="card text-center py-16">
          <FolderKanban className="w-12 h-12 mx-auto mb-4 text-slate-300 dark:text-zinc-700" />
          <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">No projects found</h3>
          <p className="text-slate-500 dark:text-zinc-400 mb-6">Get started by proposing a new project.</p>
          {canCreate && (
            <button onClick={() => setIsModalOpen(true)} className="btn-primary">
              Propose Project
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Data Table */}
          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-zinc-800/60 border-b border-slate-200 dark:border-zinc-800">
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Project Title</th>
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Avenue</th>
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Lead / Chairs</th>
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Target Date</th>
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Status</th>
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-slate-700 dark:text-zinc-300 divide-y divide-slate-100 dark:divide-zinc-800/80">
                  {data.data.map((project: any) => (
                    <tr key={project._id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors group">
                      <td className="py-4 px-4">
                        <p className="text-base font-semibold text-slate-900 dark:text-white mb-0.5">{project.title}</p>
                        <p className="text-slate-500 dark:text-zinc-400 text-sm line-clamp-1">{project.description}</p>
                      </td>
                      <td className="py-4 px-4 text-slate-500 dark:text-zinc-400">{project.avenue}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {project.leads?.slice(0, 1).map((lead: any) => (
                            <div key={lead._id} className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center text-[10px] font-bold text-primary-700 dark:text-primary-300 shrink-0">
                              {lead.firstName?.[0]}{lead.lastName?.[0]}
                            </div>
                          ))}
                          <span>{project.leads?.[0] ? `${project.leads[0].firstName} ${project.leads[0].lastName}` : '—'}</span>
                          {project.leads?.length > 1 && (
                            <span className="text-xs text-slate-400 dark:text-zinc-500">+{project.leads.length - 1}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-slate-500 dark:text-zinc-400">{formatDate(project.startDate)}</td>
                      <td className="py-4 px-4">
                        <span className={getBadgeClass(project.status)}>{project.status.toUpperCase()}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <Link
                          to={`/projects/${project._id}`}
                          className="inline-flex items-center gap-1 text-secondary-600 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300 transition-colors text-sm font-semibold opacity-0 group-hover:opacity-100 focus:opacity-100"
                        >
                          View Details
                        </Link>
                        <button className="ml-2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 p-1 rounded">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.pagination.totalPages > 1 && (
              <div className="border-t border-slate-200 dark:border-zinc-800 px-4 py-3 flex items-center justify-between">
                <p className="text-sm text-slate-500 dark:text-zinc-400">
                  Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} total)
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn-icon disabled:opacity-30"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={page >= data.pagination.totalPages}
                    className="btn-icon disabled:opacity-30"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
