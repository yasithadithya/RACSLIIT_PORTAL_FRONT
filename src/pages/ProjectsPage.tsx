import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects';
import { useAuthStore } from '../store/authStore';
import CreateProjectModal from '../components/CreateProjectModal';
import { Plus, Search, Filter, ChevronLeft, ChevronRight, FolderKanban } from 'lucide-react';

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
  const { hasPermission, user } = useAuthStore();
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

  const canCreate = hasPermission('projects', 'create');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Projects</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Manage and track all club projects and initiatives.</p>
        </div>
        {canCreate && (
          <button onClick={() => setIsModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Propose Project
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 card p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search projects..."
            className="input-field pl-9"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
          />
        </div>
        {!defaultAvenue && (
          <div className="relative w-full sm:w-48">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <select
              className="input-field pl-9 appearance-none"
              value={avenueFilter}
              onChange={(e) => { setAvenueFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Avenues</option>
              {AVENUES.map(av => <option key={av} value={av}>{av}</option>)}
            </select>
          </div>
        )}
        <div className="relative w-full sm:w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <select
            className="input-field pl-9 appearance-none"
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
        <div className="text-center py-12 text-zinc-500 dark:text-zinc-400">Loading projects...</div>
      ) : !data?.data?.length ? (
        <div className="card text-center py-16">
          <FolderKanban className="w-12 h-12 mx-auto mb-4 text-zinc-300 dark:text-zinc-700" />
          <h3 className="text-lg font-medium text-zinc-900 dark:text-white mb-1">No projects found</h3>
          <p className="text-zinc-500 dark:text-zinc-400 mb-6">Get started by proposing a new project.</p>
          {canCreate && (
            <button onClick={() => setIsModalOpen(true)} className="btn-primary">
              Propose Project
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {data.data.map((project: any) => (
              <div key={project._id} className="card-interactive flex flex-col">
                <div className="flex justify-between items-start mb-2 gap-2">
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-white line-clamp-2">{project.title}</h2>
                  <span className={`shrink-0 ${getBadgeClass(project.status)}`}>
                    {project.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400 mb-3">{project.avenue}</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 mb-6 flex-1">{project.description}</p>
                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {project.leads?.slice(0, 3).map((lead: any) => (
                      <div key={lead._id} className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-500/20 border-2 border-white dark:border-zinc-900 flex items-center justify-center text-xs font-bold text-primary-700 dark:text-primary-300" title={`${lead.firstName} ${lead.lastName}`}>
                        {lead.firstName?.[0]}{lead.lastName?.[0]}
                      </div>
                    ))}
                    {project.leads?.length > 3 && (
                      <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 border-2 border-white dark:border-zinc-900 flex items-center justify-center text-xs font-medium text-zinc-600 dark:text-zinc-300">
                        +{project.leads.length - 3}
                      </div>
                    )}
                  </div>
                  <Link to={`/projects/${project._id}`} className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                    View Details &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between card px-4 py-3">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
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
        </>
      )}

      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
