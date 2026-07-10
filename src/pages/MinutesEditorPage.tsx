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
      <div className="card flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Edit Meeting Minutes</h1>
            <span className="badge-warning">Draft</span>
          </div>
          <Link to={`/events/${eventId}/minutes`} className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-zinc-400 hover:text-primary-600 dark:hover:text-primary-400 hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Minutes View
          </Link>
        </div>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="btn-ghost border border-slate-300 dark:border-zinc-700 flex-1 sm:flex-none"
          >
            <Save className="w-4 h-4" />
            Save Draft
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="btn-primary flex-1 sm:flex-none"
          >
            <Send className="w-4 h-4" />
            Submit for Approval
          </button>
        </div>
      </div>

      {msg.text && (
        <div className={`p-4 rounded text-sm font-semibold ${msg.type === 'error' ? 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20' : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-8 space-y-6">
          <div className="card">
            <label className="input-label !mb-1">Agenda Items</label>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-3">List the topics covered, one per line.</p>
            <textarea
              name="agendaItems"
              rows={4}
              className="input-field font-mono"
              value={formData.agendaItems}
              onChange={handleChange}
              placeholder="1. Opening remarks&#10;2. Project updates"
            />
          </div>

          <div className="card">
            <div className="flex justify-between items-end mb-3">
              <div>
                <label className="input-label !mb-1">Discussion Notes</label>
                <p className="text-xs text-slate-500 dark:text-zinc-400">Use Markdown for formatting. Live preview is on the right.</p>
              </div>
            </div>
            <textarea
              name="discussionNotes"
              rows={15}
              className="input-field font-mono leading-relaxed"
              value={formData.discussionNotes}
              onChange={handleChange}
            />
          </div>

          <div className="card">
            <label className="input-label !mb-1">Key Decisions</label>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-3">List the final decisions made, one per line.</p>
            <textarea
              name="decisions"
              rows={4}
              className="input-field font-mono"
              value={formData.decisions}
              onChange={handleChange}
              placeholder="- Approved budget of 5000 LKR for venue&#10;- Moved event date to next Saturday"
            />
          </div>

          <div className="card !p-0 overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-zinc-800">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">Action Items</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">Assign tasks derived from this meeting.</p>
              </div>
              <button onClick={addActionItem} className="text-xs font-semibold text-secondary-600 dark:text-secondary-300 hover:text-secondary-700 dark:hover:text-secondary-200 flex items-center gap-1">
                <Plus className="w-4 h-4" /> Add Task
              </button>
            </div>

            {formData.actionItems.length === 0 ? (
              <div className="text-center py-8 text-slate-400 dark:text-zinc-500 text-sm">
                No action items added yet.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-zinc-800/60">
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Task</th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400 w-48">Assignee</th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400 w-40">Due Date</th>
                    <th className="px-4 py-2.5 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-zinc-800">
                  {formData.actionItems.map((item, index) => (
                    <tr key={index} className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 group">
                      <td className="p-3 align-top">
                        <input
                          type="text"
                          className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
                          placeholder="Task description"
                          value={item.task}
                          onChange={(e) => updateActionItem(index, 'task', e.target.value)}
                        />
                      </td>
                      <td className="p-3 align-top">
                        <select
                          className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
                          value={item.assigneeId}
                          onChange={(e) => updateActionItem(index, 'assigneeId', e.target.value)}
                        >
                          <option value="">Select Assignee</option>
                          {usersData?.data?.map((u: any) => (
                            <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3 align-top">
                        <input
                          type="date"
                          className="w-full px-2 py-1.5 text-sm border border-slate-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
                          value={item.dueDate ? item.dueDate.split('T')[0] : ''}
                          onChange={(e) => updateActionItem(index, 'dueDate', e.target.value)}
                        />
                      </td>
                      <td className="p-3 align-top text-right opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => removeActionItem(index)} className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Side Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card sticky top-6">
            <h3 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white flex items-center gap-2">
              Live Preview
            </h3>
            <div className="prose prose-sm dark:prose-invert max-w-none text-slate-600 dark:text-zinc-300">
              <ReactMarkdown>{formData.discussionNotes || '*Start typing to see preview...*'}</ReactMarkdown>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <UsersIcon className="w-4 h-4 text-slate-400" /> Attendees Snapshot
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-4">
              These members are automatically pulled from the event's check-in records.
            </p>
            {autoAttendees.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {autoAttendees.map((u: any) => (
                  <span key={u._id} className="badge-neutral">
                    {u.firstName} {u.lastName}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 dark:text-zinc-500 italic">No attendees checked in yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
