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

  if (loading) return <div className="p-8 text-center text-zinc-500 dark:text-zinc-400">Loading minutes...</div>;
  if (!minutes) return <div className="p-8 text-center text-red-500 dark:text-red-400">Minutes not found.</div>;

  return (
    <div className="p-8 min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-4xl mx-auto card p-8">
        <div className="flex justify-between items-center mb-8 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Meeting Minutes</h1>
          <span className={`px-3 py-1 font-bold rounded-full text-sm ${
            minutes.status === 'approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400' :
            minutes.status === 'pending_approval' ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400' :
            'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300'
          }`}>
            {minutes.status.toUpperCase()}
          </span>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-2 text-zinc-900 dark:text-white">Agenda Items</h3>
          <ul className="list-disc pl-6 text-zinc-700 dark:text-zinc-300">
            {minutes.agendaItems.map((item: string, i: number) => <li key={i}>{item}</li>)}
          </ul>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-2 text-zinc-900 dark:text-white">Decisions</h3>
          <ul className="list-disc pl-6 text-zinc-700 dark:text-zinc-300">
            {minutes.decisions.map((item: string, i: number) => <li key={i}>{item}</li>)}
          </ul>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-2 text-zinc-900 dark:text-white">Discussion Notes</h3>
          <div className="prose dark:prose-invert max-w-none bg-zinc-50 dark:bg-zinc-800/60 p-4 rounded border border-zinc-200 dark:border-zinc-800">
            <ReactMarkdown>{minutes.discussionNotes}</ReactMarkdown>
          </div>
        </div>

        {user?.role?.permissions?.some((p: any) => p.resource === 'all' || p.resource === 'minutes') && minutes.status === 'pending_approval' && (
          <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
            <button
              onClick={handleApprove}
              className="btn-primary bg-emerald-600 hover:bg-emerald-700"
            >
              Approve Minutes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
