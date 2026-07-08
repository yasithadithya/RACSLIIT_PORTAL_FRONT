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

  if (loading) return <div className="p-8 text-center">Loading minutes...</div>;
  if (!minutes) return <div className="p-8 text-center text-red-500">Minutes not found.</div>;

  return (
    <div className="p-8 min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-none p-8 border border-slate-200">
        <div className="flex justify-between items-center mb-8 border-b pb-4">
          <h1 className="text-3xl font-bold text-slate-800">Meeting Minutes</h1>
          <span className={`px-3 py-1 font-bold rounded-full text-sm ${
            minutes.status === 'approved' ? 'bg-green-100 text-green-800' :
            minutes.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
            'bg-slate-100 text-slate-800'
          }`}>
            {minutes.status.toUpperCase()}
          </span>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-2 text-slate-800">Agenda Items</h3>
          <ul className="list-disc pl-6 text-slate-700">
            {minutes.agendaItems.map((item: string, i: number) => <li key={i}>{item}</li>)}
          </ul>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-2 text-slate-800">Decisions</h3>
          <ul className="list-disc pl-6 text-slate-700">
            {minutes.decisions.map((item: string, i: number) => <li key={i}>{item}</li>)}
          </ul>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-2 text-slate-800">Discussion Notes</h3>
          <div className="prose max-w-none bg-slate-50 p-4 rounded border">
            <ReactMarkdown>{minutes.discussionNotes}</ReactMarkdown>
          </div>
        </div>

        {user?.role?.permissions?.some((p: any) => p.resource === 'all' || p.resource === 'minutes') && minutes.status === 'pending_approval' && (
          <div className="mt-8 pt-6 border-t flex justify-end">
            <button
              onClick={handleApprove}
              className="px-6 py-2 bg-green-600 text-white font-bold rounded hover:bg-green-700"
            >
              Approve Minutes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
