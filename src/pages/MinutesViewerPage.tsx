import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';

export default function MinutesViewerPage() {
  const { eventId } = useParams();
  const [minutes, setMinutes] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchMinutes = async () => {
      try {
        const response = await apiClient.get(`/minutes/event/${eventId}`);
        setMinutes(response.data);
      } catch (error) {
        console.error('Failed to fetch minutes', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMinutes();
  }, [eventId]);

  const handleApprove = async () => {
    try {
      await apiClient.post(`/minutes/event/${eventId}/approve`);
      setMinutes({ ...minutes, status: 'approved' });
      alert('Minutes approved successfully!');
    } catch (error) {
      console.error('Approval failed', error);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 dark:text-zinc-400">Loading minutes...</div>;
  if (!minutes) return <div className="p-8 text-center text-red-500 dark:text-red-400">Minutes not found.</div>;

  const statusBadge =
    minutes.status === 'approved' ? 'badge-approved' :
    minutes.status === 'pending_approval' ? 'badge-warning' :
    'badge-neutral';

  return (
    <div className="max-w-4xl mx-auto card">
      <div className="flex justify-between items-center mb-8 border-b border-slate-200 dark:border-zinc-800 pb-4">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Meeting Minutes</h1>
        <span className={statusBadge}>{minutes.status.replace('_', ' ').toUpperCase()}</span>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">Agenda Items</h3>
        <ul className="list-disc pl-6 text-slate-700 dark:text-zinc-300">
          {minutes.agendaItems.map((item: string, i: number) => <li key={i}>{item}</li>)}
        </ul>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">Decisions</h3>
        <ul className="list-disc pl-6 text-slate-700 dark:text-zinc-300">
          {minutes.decisions.map((item: string, i: number) => <li key={i}>{item}</li>)}
        </ul>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">Discussion Notes</h3>
        <div className="prose prose-sm dark:prose-invert max-w-none surface-muted p-4">
          <ReactMarkdown>{minutes.discussionNotes}</ReactMarkdown>
        </div>
      </div>

      {user?.role?.permissions?.some((p: any) => p.resource === 'all' || p.resource === 'minutes') && minutes.status === 'pending_approval' && (
        <div className="pt-6 border-t border-slate-200 dark:border-zinc-800 flex justify-end">
          <button
            onClick={handleApprove}
            className="btn-primary"
          >
            Approve Minutes
          </button>
        </div>
      )}
    </div>
  );
}
