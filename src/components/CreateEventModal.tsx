import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateEvent, useUpdateEvent } from '../hooks/useEvents';
import { useProjects } from '../hooks/useProjects';
import { createEventSchema, type CreateEventFormValues } from '../validation/schemas';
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

const RECURRENCE_OPTIONS = [
  { label: 'Does not repeat', value: '' },
  { label: 'Weekly', value: 'FREQ=WEEKLY' },
  { label: 'Every 2 weeks', value: 'FREQ=WEEKLY;INTERVAL=2' },
  { label: 'Monthly', value: 'FREQ=MONTHLY' },
];

const emptyEvent: CreateEventFormValues = {
  title: '',
  description: '',
  type: 'meeting',
  avenue: '',
  linkedProjectId: '',
  location: '',
  startTime: '',
  endTime: '',
  recurringRule: '',
};

export default function CreateEventModal({ isOpen, onClose, eventToEdit, defaultDate }: CreateEventModalProps) {
  const isEditing = !!eventToEdit;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateEventFormValues>({
    resolver: zodResolver(createEventSchema),
    defaultValues: emptyEvent,
  });

  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent();

  // Only fetch ongoing or approved projects to link
  const projectsQuery = useProjects({ limit: 100, status: 'ongoing' });

  useEffect(() => {
    if (eventToEdit) {
      reset({
        title: eventToEdit.title || '',
        description: eventToEdit.description || '',
        type: eventToEdit.type || 'meeting',
        avenue: eventToEdit.avenue || '',
        linkedProjectId: eventToEdit.linkedProjectId?._id || eventToEdit.linkedProjectId || '',
        location: eventToEdit.location || '',
        startTime: eventToEdit.startTime ? eventToEdit.startTime.substring(0, 16) : '',
        endTime: eventToEdit.endTime ? eventToEdit.endTime.substring(0, 16) : '',
        recurringRule: eventToEdit.recurringRule || '',
      });
    } else {
      reset({
        ...emptyEvent,
        startTime: defaultDate ? `${defaultDate}T09:00` : '',
        endTime: defaultDate ? `${defaultDate}T10:00` : '',
      });
    }
  }, [eventToEdit, isOpen, defaultDate, reset]);

  if (!isOpen) return null;

  const onSubmit = (values: CreateEventFormValues) => {
    const submitData: any = { ...values };
    // <input type="datetime-local"> yields "YYYY-MM-DDTHH:mm" (no seconds/timezone),
    // but the backend requires full ISO-8601 UTC strings (z.string().datetime()).
    submitData.startTime = new Date(submitData.startTime).toISOString();
    submitData.endTime = new Date(submitData.endTime).toISOString();
    if (!submitData.linkedProjectId) delete submitData.linkedProjectId;
    if (!submitData.avenue) delete submitData.avenue;
    if (!submitData.recurringRule) delete submitData.recurringRule;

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
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl w-full max-w-2xl my-auto">
        <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {isEditing ? 'Edit Event' : 'Create New Event'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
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
            <label className="input-label">Event Title *</label>
            <input type="text" className="input-field" {...register('title')} />
            {errors.title && <p className="input-error">{errors.title.message}</p>}
          </div>

          <div>
            <label className="input-label">Description</label>
            <textarea rows={2} className="input-field" {...register('description')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Event Type *</label>
              <select className="input-field" {...register('type')}>
                <option value="meeting">Meeting</option>
                <option value="project_session">Project Session</option>
                <option value="social">Social Event</option>
              </select>
            </div>
            <div>
              <label className="input-label">Location *</label>
              <input type="text" className="input-field" {...register('location')} />
              {errors.location && <p className="input-error">{errors.location.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Start Time *</label>
              <input type="datetime-local" className="input-field" {...register('startTime')} />
              {errors.startTime && <p className="input-error">{errors.startTime.message}</p>}
            </div>
            <div>
              <label className="input-label">End Time *</label>
              <input type="datetime-local" className="input-field" {...register('endTime')} />
              {errors.endTime && <p className="input-error">{errors.endTime.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Avenue (Optional)</label>
              <select className="input-field" {...register('avenue')}>
                <option value="">No specific avenue</option>
                {AVENUES.map(av => <option key={av} value={av}>{av}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Link to Project (Optional)</label>
              <select className="input-field" {...register('linkedProjectId')}>
                <option value="">No linked project</option>
                {projectsQuery.data?.data?.map((p: any) => (
                  <option key={p._id} value={p._id}>{p.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="input-label">Repeats</label>
            <select className="input-field" {...register('recurringRule')}>
              {RECURRENCE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Recurring events are expanded on the calendar and iCal feed based on this pattern; occurrences are not stored individually.</p>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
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
