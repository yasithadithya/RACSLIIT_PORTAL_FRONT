import { useState, useMemo } from 'react';
import { useBookings, useCreateBooking, useUpdateBookingStatus, useDeleteBooking } from '../hooks/useBookings';
import { useAuthStore } from '../store/authStore';
import { Calendar as CalendarIcon, MapPin, Clock, Plus, CheckCircle, XCircle, Trash2, AlertTriangle } from 'lucide-react';

export default function VenueBookingPage() {
  const [filterVenue, setFilterVenue] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ venue: '', title: '', startTime: '', endTime: '', reason: '' });
  const [errorMsg, setErrorMsg] = useState('');

  const { data, isLoading } = useBookings({
    venue: filterVenue || undefined,
    status: filterStatus || undefined,
    limit: 50
  });

  const createMutation = useCreateBooking();
  const updateMutation = useUpdateBookingStatus();
  const deleteMutation = useDeleteBooking();

  const { user, hasPermission, isAdmin } = useAuthStore();
  const bookings = data?.data || [];

  const canApprove = hasPermission('events', 'approve') || isAdmin();

  // Proactive conflict preview: existing approved bookings for the selected venue
  // that overlap the requested time slot, shown before the user submits.
  const { data: venueBookingsData } = useBookings({
    venue: formData.venue || undefined,
    status: 'approved',
    limit: 100,
  });

  const conflictingBookings = useMemo(() => {
    if (!formData.venue || !formData.startTime || !formData.endTime) return [];
    const requestedStart = new Date(formData.startTime).getTime();
    const requestedEnd = new Date(formData.endTime).getTime();
    if (isNaN(requestedStart) || isNaN(requestedEnd)) return [];

    return (venueBookingsData?.data || []).filter((b: any) => {
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();
      return bStart < requestedEnd && bEnd > requestedStart;
    });
  }, [formData.venue, formData.startTime, formData.endTime, venueBookingsData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    // <input type="datetime-local"> yields "YYYY-MM-DDTHH:mm" (no seconds/timezone),
    // but the backend requires full ISO-8601 UTC strings (z.string().datetime()).
    const submitData = {
      ...formData,
      startTime: new Date(formData.startTime).toISOString(),
      endTime: new Date(formData.endTime).toISOString(),
    };
    createMutation.mutate(submitData, {
      onSuccess: () => {
        setIsModalOpen(false);
        setFormData({ venue: '', title: '', startTime: '', endTime: '', reason: '' });
      },
      onError: (error: any) => {
        setErrorMsg(error.response?.data?.message || 'Failed to request booking');
      }
    });
  };

  const handleStatusUpdate = (id: string, status: string) => {
    updateMutation.mutate({ id, status });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Venue Bookings</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Request and manage venue reservations for club events.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" /> Request Venue
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60 flex gap-4">
          <select
            className="w-full md:w-48 input-field"
            value={filterVenue}
            onChange={(e) => setFilterVenue(e.target.value)}
          >
            <option value="">All Venues</option>
            <option value="Main Auditorium">Main Auditorium</option>
            <option value="Mini Auditorium">Mini Auditorium</option>
            <option value="A400 Hall">A400 Hall</option>
            <option value="Student Center">Student Center</option>
          </select>

          <select
            className="w-full md:w-48 input-field"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-zinc-500 dark:text-zinc-400">Loading bookings...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Venue</th>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Event Details</th>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Time Slot</th>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
                {bookings.map((booking: any) => (
                  <tr key={booking._id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-white">
                        <MapPin className="w-4 h-4 text-zinc-400" />
                        {booking.venue}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-white">{booking.title}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Requested by: {booking.requestedBy?.firstName} {booking.requestedBy?.lastName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                        <CalendarIcon className="w-4 h-4 text-zinc-400" />
                        {new Date(booking.startTime).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                        <Clock className="w-3 h-3 text-zinc-400" />
                        {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                        booking.status === 'approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400' :
                        booking.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-400' :
                        'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {canApprove && booking.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleStatusUpdate(booking._id, 'approved')}
                            className="p-1.5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded"
                            title="Approve"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(booking._id, 'rejected')}
                            className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded"
                            title="Reject"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                      {(user?._id === booking.requestedBy?._id || canApprove) && (
                        <button
                          onClick={() => {
                            if(confirm('Are you sure you want to delete this booking?')) {
                              deleteMutation.mutate(booking._id);
                            }
                          }}
                          className="mt-2 p-1.5 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-zinc-500 dark:text-zinc-400">
                      No bookings found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-zinc-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Request Venue</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20 rounded text-sm font-medium">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="input-label">Venue Name</label>
                <select
                  required
                  className="input-field"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                >
                  <option value="">Select a venue</option>
                  <option value="Main Auditorium">Main Auditorium</option>
                  <option value="Mini Auditorium">Mini Auditorium</option>
                  <option value="A400 Hall">A400 Hall</option>
                  <option value="Student Center">Student Center</option>
                </select>
              </div>

              <div>
                <label className="input-label">Event Title / Purpose</label>
                <input
                  required
                  type="text"
                  className="input-field"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Start Time</label>
                  <input
                    required
                    type="datetime-local"
                    className="input-field"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className="input-label">End Time</label>
                  <input
                    required
                    type="datetime-local"
                    className="input-field"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  />
                </div>
              </div>

              {conflictingBookings.length > 0 && (
                <div className="p-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded text-sm text-amber-800 dark:text-amber-400 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">This venue is already booked during part of this time slot:</p>
                    <ul className="mt-1 space-y-0.5">
                      {conflictingBookings.map((b: any) => (
                        <li key={b._id}>
                          {b.title} — {new Date(b.startTime).toLocaleString()} to {new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div>
                <label className="input-label">Additional Reason/Notes</label>
                <textarea
                  className="input-field"
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="btn-primary"
                >
                  {createMutation.isPending ? 'Requesting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
