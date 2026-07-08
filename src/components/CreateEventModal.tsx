import { useState, useEffect } from 'react';
import { useCreateEvent, useUpdateEvent } from '../hooks/useEvents';
import { useProjects } from '../hooks/useProjects';
import { X } from 'lucide-react';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventToEdit?: any;
  defaultDate?: string;
}

const AVENUES = [
  'Community Service',
  'Club Service',
  'Professional Development',
  'International Service',
  'Youth Service',
  'Public Relations',
  'Membership',
];

export default function CreateEventModal({ isOpen, onClose, eventToEdit, defaultDate }: CreateEventModalProps) {
  const isEditing = !!eventToEdit;
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'meeting',
    avenue: '',
    linkedProjectId: '',
    location: '',
    startTime: '',
    endTime: '',
  });

  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent();
  
  // Only fetch ongoing or approved projects to link
  const projectsQuery = useProjects({ limit: 100, status: 'ongoing' });

  useEffect(() => {
    if (eventToEdit) {
      setFormData({
        title: eventToEdit.title || '',
        description: eventToEdit.description || '',
        type: eventToEdit.type || 'meeting',
        avenue: eventToEdit.avenue || '',
        linkedProjectId: eventToEdit.linkedProjectId?._id || eventToEdit.linkedProjectId || '',
        location: eventToEdit.location || '',
        startTime: eventToEdit.startTime ? eventToEdit.startTime.substring(0, 16) : '',
        endTime: eventToEdit.endTime ? eventToEdit.endTime.substring(0, 16) : '',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        type: 'meeting',
        avenue: '',
        linkedProjectId: '',
        location: '',
        startTime: defaultDate ? `${defaultDate}T09:00` : '',
        endTime: defaultDate ? `${defaultDate}T10:00` : '',
      });
    }
  }, [eventToEdit, isOpen, defaultDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData: any = { ...formData };
    if (!submitData.linkedProjectId) delete submitData.linkedProjectId;
    if (!submitData.avenue) delete submitData.avenue;

    if (isEditing) {
      updateMutation.mutate(
        { id: eventToEdit._id, data: submitData },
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
            {isEditing ? 'Edit Event' : 'Create New Event'}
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
            <label className="block mb-1.5 text-sm font-medium text-slate-700">Event Title *</label>
            <input
              type="text"
              required
              className="input-field"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={2}
              className="input-field"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Event Type *</label>
              <select
                required
                className="input-field"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="meeting">Meeting</option>
                <option value="project_session">Project Session</option>
                <option value="social">Social Event</option>
              </select>
            </div>
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Location *</label>
              <input
                type="text"
                required
                className="input-field"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Start Time *</label>
              <input
                type="datetime-local"
                required
                className="input-field"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              />
            </div>
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">End Time *</label>
              <input
                type="datetime-local"
                required
                className="input-field"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Avenue (Optional)</label>
              <select
                className="input-field"
                value={formData.avenue}
                onChange={(e) => setFormData({ ...formData, avenue: e.target.value })}
              >
                <option value="">No specific avenue</option>
                {AVENUES.map(av => <option key={av} value={av}>{av}</option>)}
              </select>
            </div>
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700">Link to Project (Optional)</label>
              <select
                className="input-field"
                value={formData.linkedProjectId}
                onChange={(e) => setFormData({ ...formData, linkedProjectId: e.target.value })}
              >
                <option value="">No linked project</option>
                {projectsQuery.data?.data?.map((p: any) => (
                  <option key={p._id} value={p._id}>{p.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="btn-primary flex-1 disabled:opacity-60">
              {isPending ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
