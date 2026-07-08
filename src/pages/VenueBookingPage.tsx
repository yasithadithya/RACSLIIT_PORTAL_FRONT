import { useState } from 'react';
import { useBookings, useCreateBooking, useUpdateBookingStatus, useDeleteBooking } from '../hooks/useBookings';
import { useAuthStore } from '../store/authStore';
import { Calendar as CalendarIcon, MapPin, Clock, Plus, CheckCircle, XCircle, Trash2 } from 'lucide-react';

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    createMutation.mutate(formData, {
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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Venue Bookings</h1>
          <p className="text-slate-500 mt-1">Request and manage venue reservations for club events.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Request Venue
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex gap-4">
          <select 
            className="w-full md:w-48 border border-slate-200 rounded-lg text-sm px-3 py-2 bg-white focus:outline-none focus:border-primary-500"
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
            className="w-full md:w-48 border border-slate-200 rounded-lg text-sm px-3 py-2 bg-white focus:outline-none focus:border-primary-500"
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
          <div className="p-12 text-center text-slate-500">Loading bookings...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Venue</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Event Details</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Time Slot</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 bg-white">
                {bookings.map((booking: any) => (
                  <tr key={booking._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-semibold text-slate-900">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        {booking.venue}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-slate-900">{booking.title}</div>
                      <div className="text-xs text-slate-500 mt-1">Requested by: {booking.requestedBy?.firstName} {booking.requestedBy?.lastName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-slate-700">
                        <CalendarIcon className="w-4 h-4 text-slate-400" />
                        {new Date(booking.startTime).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                        booking.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                        booking.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {canApprove && booking.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleStatusUpdate(booking._id, 'approved')}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded"
                            title="Approve"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleStatusUpdate(booking._id, 'rejected')}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded"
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
                          className="mt-2 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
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
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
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
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Request Venue</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded text-sm font-medium">
                  {errorMsg}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Venue Name</label>
                <select
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 focus:outline-none"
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
                <label className="block text-sm font-medium text-slate-700 mb-1">Event Title / Purpose</label>
                <input
                  required
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 focus:outline-none"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                  <input
                    required
                    type="datetime-local"
                    className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 focus:outline-none text-sm"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                  <input
                    required
                    type="datetime-local"
                    className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 focus:outline-none text-sm"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Additional Reason/Notes</label>
                <textarea
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 focus:outline-none"
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 font-medium text-slate-600 hover:bg-slate-100 rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="btn-primary disabled:opacity-50"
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
