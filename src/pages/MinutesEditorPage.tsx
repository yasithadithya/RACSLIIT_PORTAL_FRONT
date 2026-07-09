import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import apiClient from '../api/client';
import { ArrowLeft, Plus, Trash2, Save, Send, Users as UsersIcon } from 'lucide-react';
import { useUsers } from '../hooks/useAuth';
import { useEventAttendance } from '../hooks/useAttendance';

export default function MinutesEditorPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    agendaItems: '',
    discussionNotes: '# Discussion Notes\n\n- ',
    decisions: '',
    actionItems: [] as any[]
  });

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const { data: usersData } = useUsers({ limit: 1000 });
  const { data: attendance } = useEventAttendance(eventId!);

  useEffect(() => {
    const fetchMinutes = async () => {
      try {
        const response = await apiClient.get(`/minutes/event/${eventId}`);
        if (response.data) {
          setFormData({
            agendaItems: response.data.agendaItems.join('\n'),
            discussionNotes: response.data.discussionNotes,
            decisions: response.data.decisions.join('\n'),
            actionItems: response.data.actionItems || []
          });
        }
      } catch (error) {
        // Ignored, might not exist yet
      }
    };
    fetchMinutes();
  }, [eventId]);

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addActionItem = () => {
    setFormData({
      ...formData,
      actionItems: [
        ...formData.actionItems,
        { task: '', assigneeId: '', dueDate: new Date().toISOString(), status: 'open' }
      ]
    });
  };

  const updateActionItem = (index: number, field: string, value: string) => {
    const newItems = [...formData.actionItems];
    if (field === 'dueDate' && value) {
      newItems[index][field] = new Date(value).toISOString();
    } else {
      newItems[index][field] = value;
    }
    setFormData({ ...formData, actionItems: newItems });
  };

  const removeActionItem = (index: number) => {
    const newItems = [...formData.actionItems];
    newItems.splice(index, 1);
    setFormData({ ...formData, actionItems: newItems });
  };

  const handleSave = async (submitForApproval = false) => {
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      const payload = {
        eventId,
        agendaItems: formData.agendaItems.split('\n').filter(item => item.trim() !== ''),
        discussionNotes: formData.discussionNotes,
        decisions: formData.decisions.split('\n').filter(item => item.trim() !== ''),
        actionItems: formData.actionItems.filter(item => item.task && item.assigneeId)
      };

      await apiClient.post(`/minutes/event/${eventId}`, payload);

      if (submitForApproval) {
        await apiClient.post(`/minutes/event/${eventId}/submit`);
        setMsg({ type: 'success', text: 'Minutes submitted for approval!' });
        setTimeout(() => navigate(`/events/${eventId}/minutes`), 2000);
      } else {
        setMsg({ type: 'success', text: 'Draft saved successfully!' });
      }
    } catch (error: any) {
      setMsg({ type: 'error', text: error.response?.data?.message || 'Failed to save minutes' });
    } finally {
      setSaving(false);
    }
  };

  const autoAttendees = attendance?.map((a: any) => a.userId) || [];

  return (
    <div className="max-w-[1440px] mx-auto space-y-6 min-h-[calc(100vh-8rem)]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
            <ArrowLeft className="w-4 h-4" />
            <Link to={`/events/${eventId}/minutes`} className="text-xs font-semibold uppercase tracking-wider hover:underline">
              Back to Minutes View
            </Link>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Edit Meeting Minutes</h1>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="btn-ghost border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          >
            <Save className="w-4 h-4" />
            Save Draft
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="btn-primary bg-emerald-600 hover:bg-emerald-700"
          >
            <Send className="w-4 h-4" />
            Submit for Approval
          </button>
        </div>
      </div>

      {msg.text && (
        <div className={`p-4 rounded-lg text-sm font-semibold ${msg.type === 'error' ? 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20' : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-8 space-y-6">
          <div className="card">
            <label className="block mb-2 font-semibold text-zinc-900 dark:text-white">Agenda Items</label>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">List the topics covered, one per line.</p>
            <textarea
              name="agendaItems"
              rows={4}
              className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 font-mono text-sm"
              value={formData.agendaItems}
              onChange={handleChange}
              placeholder="1. Opening remarks&#10;2. Project updates"
            />
          </div>

          <div className="card">
            <div className="flex justify-between items-end mb-3">
              <div>
                <label className="block mb-1 font-semibold text-zinc-900 dark:text-white">Discussion Notes</label>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Use Markdown for formatting. Live preview is on the right.</p>
              </div>
            </div>
            <textarea
              name="discussionNotes"
              rows={15}
              className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 font-mono text-sm leading-relaxed"
              value={formData.discussionNotes}
              onChange={handleChange}
            />
          </div>

          <div className="card">
            <label className="block mb-2 font-semibold text-zinc-900 dark:text-white">Key Decisions</label>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">List the final decisions made, one per line.</p>
            <textarea
              name="decisions"
              rows={4}
              className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 font-mono text-sm"
              value={formData.decisions}
              onChange={handleChange}
              placeholder="- Approved budget of 5000 LKR for venue&#10;- Moved event date to next Saturday"
            />
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-semibold text-zinc-900 dark:text-white">Action Items</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Assign tasks derived from this meeting.</p>
              </div>
              <button onClick={addActionItem} className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 bg-primary-50 dark:bg-primary-500/10 px-3 py-1.5 rounded flex items-center gap-1">
                <Plus className="w-4 h-4" /> Add Task
              </button>
            </div>

            {formData.actionItems.length === 0 ? (
              <div className="text-center py-8 text-zinc-400 dark:text-zinc-500 text-sm">
                No action items added yet.
              </div>
            ) : (
              <div className="space-y-3">
                {formData.actionItems.map((item, index) => (
                  <div key={index} className="flex flex-col md:flex-row gap-3 items-start md:items-center bg-zinc-50 dark:bg-zinc-800/60 p-3 rounded border border-zinc-200 dark:border-zinc-800">
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                      placeholder="Task description"
                      value={item.task}
                      onChange={(e) => updateActionItem(index, 'task', e.target.value)}
                    />
                    <select
                      className="w-full md:w-48 px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                      value={item.assigneeId}
                      onChange={(e) => updateActionItem(index, 'assigneeId', e.target.value)}
                    >
                      <option value="">Select Assignee</option>
                      {usersData?.data?.map((u: any) => (
                        <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
                      ))}
                    </select>
                    <input
                      type="date"
                      className="w-full md:w-40 px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                      value={item.dueDate ? item.dueDate.split('T')[0] : ''}
                      onChange={(e) => updateActionItem(index, 'dueDate', e.target.value)}
                    />
                    <button onClick={() => removeActionItem(index)} className="p-2 text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-colors self-end md:self-auto">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Side Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card sticky top-6 bg-zinc-900 dark:bg-black text-white border-zinc-800">
            <h3 className="text-lg font-semibold mb-4 text-zinc-100 flex items-center gap-2">
              Live Preview
            </h3>
            <div className="prose prose-invert prose-sm max-w-none text-zinc-300">
              <ReactMarkdown>{formData.discussionNotes || '*Start typing to see preview...*'}</ReactMarkdown>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-zinc-900 dark:text-white mb-2 flex items-center gap-2">
              <UsersIcon className="w-4 h-4 text-zinc-400" /> Attendees Snapshot
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
              These members are automatically pulled from the event's check-in records.
            </p>
            {autoAttendees.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {autoAttendees.map((u: any) => (
                  <span key={u._id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-medium border border-zinc-200 dark:border-zinc-700">
                    {u.firstName} {u.lastName}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-zinc-400 dark:text-zinc-500 italic">No attendees checked in yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
