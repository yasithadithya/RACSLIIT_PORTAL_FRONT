import { useState, useEffect } from 'react';
import { useCreateProject, useUpdateProject } from '../hooks/useProjects';
import { useUsers } from '../hooks/useAuth';
import { X } from 'lucide-react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectToEdit?: any;
}

export default function CreateProjectModal({ isOpen, onClose, projectToEdit }: CreateProjectModalProps) {
  const isEditing = !!projectToEdit;
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    avenue: 'Community Service',
    leads: [] as string[],
    committeeMembers: [] as string[],
    budget: { estimated: 0, actual: 0 },
    startDate: '',
    endDate: '',
    targetBeneficiaries: '',
  });

  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const usersQuery = useUsers({ limit: 1000 }); // Fetch all active users for selection

  useEffect(() => {
    if (projectToEdit) {
      setFormData({
        title: projectToEdit.title || '',
        description: projectToEdit.description || '',
        avenue: projectToEdit.avenue || 'Community Service',
        leads: projectToEdit.leads?.map((l: any) => l._id || l) || [],
        committeeMembers: projectToEdit.committeeMembers?.map((c: any) => c._id || c) || [],
        budget: {
          estimated: projectToEdit.budget?.estimated || 0,
          actual: projectToEdit.budget?.actual || 0,
        },
        startDate: projectToEdit.startDate ? projectToEdit.startDate.substring(0, 16) : '',
        endDate: projectToEdit.endDate ? projectToEdit.endDate.substring(0, 16) : '',
        targetBeneficiaries: projectToEdit.targetBeneficiaries || '',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        avenue: 'Community Service',
        leads: [],
        committeeMembers: [],
        budget: { estimated: 0, actual: 0 },
        startDate: '',
        endDate: '',
        targetBeneficiaries: '',
      });
    }
  }, [projectToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prepare data
    const submitData: any = {
      ...formData,
    };
    if (!submitData.startDate) delete submitData.startDate;
    if (!submitData.endDate) delete submitData.endDate;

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

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-auto">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {isEditing ? 'Edit Project' : 'Create New Project'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {errorMessage}
            </div>
          )}

          <div>
            <label className="block mb-1.5 text-sm font-medium text-slate-700">Project Title *</label>
            <input
              type="text"
              required
              className="input-field"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-medium text-slate-700">Description *</label>
            <textarea
              required
              rows={3}
              className="input-field"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Avenue *</label>
              <select
                required
                className="input-field"
                value={formData.avenue}
                onChange={(e) => setFormData({ ...formData, avenue: e.target.value })}
              >
                <option value="Community Service">Community Service</option>
                <option value="Club Service">Club Service</option>
                <option value="Professional Development">Professional Development</option>
                <option value="International Service">International Service</option>
                <option value="Youth Service">Youth Service</option>
                <option value="Public Relations">Public Relations</option>
                <option value="Membership">Membership</option>
              </select>
            </div>
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Target Beneficiaries</label>
              <input
                type="text"
                className="input-field"
                value={formData.targetBeneficiaries}
                onChange={(e) => setFormData({ ...formData, targetBeneficiaries: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Start Date</label>
              <input
                type="datetime-local"
                className="input-field"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">End Date</label>
              <input
                type="datetime-local"
                className="input-field"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Estimated Budget (LKR)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={formData.budget.estimated}
                onChange={(e) => setFormData({ ...formData, budget: { ...formData.budget, estimated: Number(e.target.value) } })}
              />
            </div>
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Actual Budget (LKR)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={formData.budget.actual}
                onChange={(e) => setFormData({ ...formData, budget: { ...formData.budget, actual: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-medium text-slate-700">Project Leads (Hold Ctrl to select multiple)</label>
            <select
              multiple
              className="input-field min-h-[100px]"
              value={formData.leads}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, option => option.value);
                setFormData({ ...formData, leads: selected });
              }}
            >
              {usersQuery.data?.data?.map((u: any) => (
                <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-medium text-slate-700">Committee Members (Hold Ctrl to select multiple)</label>
            <select
              multiple
              className="input-field min-h-[100px]"
              value={formData.committeeMembers}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, option => option.value);
                setFormData({ ...formData, committeeMembers: selected });
              }}
            >
              {usersQuery.data?.data?.map((u: any) => (
                <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-100">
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
