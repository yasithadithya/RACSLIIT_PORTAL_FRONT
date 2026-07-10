import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateProject, useUpdateProject } from '../hooks/useProjects';
import { useUsers } from '../hooks/useAuth';
import { createProjectSchema, type CreateProjectFormValues, type CreateProjectFormOutput } from '../validation/schemas';
import { X, Plus, Trash2 } from 'lucide-react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectToEdit?: any;
}

const emptyProject: CreateProjectFormValues = {
  title: '',
  description: '',
  avenue: 'Community Service',
  leads: [],
  committeeMembers: [],
  budget: { estimated: 0, actual: 0 },
  budgetProposalUrl: '',
  startDate: '',
  endDate: '',
  targetBeneficiaries: '',
  sponsors: [],
  externalLinks: [],
};

export default function CreateProjectModal({ isOpen, onClose, projectToEdit }: CreateProjectModalProps) {
  const isEditing = !!projectToEdit;

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateProjectFormValues, any, CreateProjectFormOutput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: emptyProject,
  });

  const sponsorsArray = useFieldArray({ control, name: 'sponsors' });
  const linksArray = useFieldArray({ control, name: 'externalLinks' });

  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const usersQuery = useUsers({ limit: 1000 }); // Fetch all active users for selection

  useEffect(() => {
    if (projectToEdit) {
      reset({
        title: projectToEdit.title || '',
        description: projectToEdit.description || '',
        avenue: projectToEdit.avenue || 'Community Service',
        leads: projectToEdit.leads?.map((l: any) => l._id || l) || [],
        committeeMembers: projectToEdit.committeeMembers?.map((c: any) => c._id || c) || [],
        budget: {
          estimated: projectToEdit.budget?.estimated || 0,
          actual: projectToEdit.budget?.actual || 0,
        },
        budgetProposalUrl: projectToEdit.budgetProposalUrl || '',
        startDate: projectToEdit.startDate ? projectToEdit.startDate.substring(0, 16) : '',
        endDate: projectToEdit.endDate ? projectToEdit.endDate.substring(0, 16) : '',
        targetBeneficiaries: projectToEdit.targetBeneficiaries || '',
        sponsors: projectToEdit.sponsors || [],
        externalLinks: projectToEdit.externalLinks || [],
      });
    } else {
      reset(emptyProject);
    }
  }, [projectToEdit, isOpen, reset]);

  if (!isOpen) return null;

  const onSubmit = (values: CreateProjectFormOutput) => {
    const submitData: any = { ...values };
    // <input type="datetime-local"> yields "YYYY-MM-DDTHH:mm" (no seconds/timezone),
    // but the backend requires full ISO-8601 UTC strings (z.string().datetime()).
    if (submitData.startDate) submitData.startDate = new Date(submitData.startDate).toISOString();
    else delete submitData.startDate;
    if (submitData.endDate) submitData.endDate = new Date(submitData.endDate).toISOString();
    else delete submitData.endDate;
    // The backend rejects an empty string for the optional URL field — omit it entirely.
    if (!submitData.budgetProposalUrl) delete submitData.budgetProposalUrl;

    if (isEditing) {
      updateMutation.mutate(
        { id: projectToEdit._id, data: submitData },
        { onSuccess: () => onClose() }
      );
    } else {
      createMutation.mutate(
        submitData,
        { onSuccess: () => onClose() }
      );
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const error = createMutation.error || updateMutation.error;
  const errorMessage = error ? (error as any).response?.data?.message || 'Operation failed' : null;

  const leads = watch('leads');
  const committeeMembers = watch('committeeMembers');

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-xl w-full max-w-2xl my-auto">
        <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-zinc-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {isEditing ? 'Edit Project' : 'Create New Project'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg">
              {errorMessage}
            </div>
          )}

          <div>
            <label className="input-label">Project Title *</label>
            <input type="text" className="input-field" {...register('title')} />
            {errors.title && <p className="input-error">{errors.title.message}</p>}
          </div>

          <div>
            <label className="input-label">Description *</label>
            <textarea rows={3} className="input-field" {...register('description')} />
            {errors.description && <p className="input-error">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Avenue *</label>
              <select className="input-field" {...register('avenue')}>
                <option value="Community Service">Community Service</option>
                <option value="Club Service">Club Service</option>
                <option value="Professional Development">Professional Development</option>
                <option value="International Service">International Service</option>
                <option value="Youth Service">Youth Service</option>
                <option value="Public Relations">Public Relations</option>
                <option value="Membership">Membership</option>
              </select>
              {errors.avenue && <p className="input-error">{errors.avenue.message}</p>}
            </div>
            <div>
              <label className="input-label">Target Beneficiaries</label>
              <input type="text" className="input-field" {...register('targetBeneficiaries')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Start Date</label>
              <input type="datetime-local" className="input-field" {...register('startDate')} />
            </div>
            <div>
              <label className="input-label">End Date</label>
              <input type="datetime-local" className="input-field" {...register('endDate')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Estimated Budget (LKR)</label>
              <input type="number" min="0" className="input-field" {...register('budget.estimated')} />
            </div>
            <div>
              <label className="input-label">Actual Budget (LKR)</label>
              <input type="number" min="0" className="input-field" {...register('budget.actual')} />
            </div>
          </div>

          <div>
            <label className="input-label">Proposed Budget Attachment Link</label>
            <input type="text" placeholder="https://drive.google.com/..." className="input-field" {...register('budgetProposalUrl')} />
            {errors.budgetProposalUrl && <p className="input-error">{errors.budgetProposalUrl.message}</p>}
            <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">Required before this proposal can be approved. You can also add it at approval time.</p>
          </div>

          <div>
            <label className="input-label">Project Leads (Hold Ctrl to select multiple)</label>
            <select
              multiple
              className="input-field min-h-[100px]"
              value={leads}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, option => option.value);
                setValue('leads', selected);
              }}
            >
              {usersQuery.data?.data?.map((u: any) => (
                <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="input-label">Committee Members (Hold Ctrl to select multiple)</label>
            <select
              multiple
              className="input-field min-h-[100px]"
              value={committeeMembers}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, option => option.value);
                setValue('committeeMembers', selected);
              }}
            >
              {usersQuery.data?.data?.map((u: any) => (
                <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-zinc-300">Sponsors / Partner Organizations</label>
              <button
                type="button"
                onClick={() => sponsorsArray.append({ name: '', contactInfo: '' })}
                className="text-xs font-medium text-primary-600 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add Sponsor
              </button>
            </div>
            <div className="space-y-2">
              {sponsorsArray.fields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-start">
                  <input
                    type="text"
                    placeholder="Sponsor name"
                    className="input-field flex-1"
                    {...register(`sponsors.${index}.name` as const)}
                  />
                  <input
                    type="text"
                    placeholder="Contact info"
                    className="input-field flex-1"
                    {...register(`sponsors.${index}.contactInfo` as const)}
                  />
                  <button
                    type="button"
                    onClick={() => sponsorsArray.remove(index)}
                    className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {sponsorsArray.fields.length === 0 && (
                <p className="text-xs text-slate-400 dark:text-zinc-500">No sponsors added yet.</p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-zinc-300">External Links (proposal doc, photo album, etc.)</label>
              <button
                type="button"
                onClick={() => linksArray.append({ label: '', url: '' })}
                className="text-xs font-medium text-primary-600 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add Link
              </button>
            </div>
            <div className="space-y-2">
              {linksArray.fields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-start">
                  <input
                    type="text"
                    placeholder="Label (e.g. Proposal Doc)"
                    className="input-field flex-1"
                    {...register(`externalLinks.${index}.label` as const)}
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="https://..."
                      className="input-field w-full"
                      {...register(`externalLinks.${index}.url` as const)}
                    />
                    {errors.externalLinks?.[index]?.url && (
                      <p className="input-error">{errors.externalLinks[index]?.url?.message}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => linksArray.remove(index)}
                    className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {linksArray.fields.length === 0 && (
                <p className="text-xs text-slate-400 dark:text-zinc-500">No external links added yet.</p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="btn-primary flex-1 disabled:opacity-60">
              {isPending ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
