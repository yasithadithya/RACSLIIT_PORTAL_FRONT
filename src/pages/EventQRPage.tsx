import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ScanLine, StopCircle, Download, ArrowLeft, Search } from 'lucide-react';
import { useUsers } from '../hooks/useAuth';
import { useEventAttendance, useManualCheckIn } from '../hooks/useAttendance';
import { useEvent } from '../hooks/useEvents';

export default function EventQRPage() {
  const { id } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: event } = useEvent(id!);
  const { data: attendanceRecords } = useEventAttendance(id!);
  const { data: usersData } = useUsers({ limit: 1000, search: searchQuery || undefined });
  const manualCheckInMutation = useManualCheckIn();

  const handleManualCheckIn = (userId: string) => {
    manualCheckInMutation.mutate({ eventId: id!, userId });
  };

  const attendanceCount = attendanceRecords?.length || 0;
  // Fallback to active users count if we don't know expected
  const expectedCount = usersData?.data?.length || 0; 
  const attendanceRate = expectedCount > 0 ? Math.round((attendanceCount / expectedCount) * 100) : 0;

  return (
    <div className="max-w-[1440px] mx-auto h-full flex flex-col -mt-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-1">
            <ArrowLeft className="w-4 h-4" />
            <Link to="/calendar" className="text-xs font-semibold uppercase tracking-wider hover:underline">
              Back to Calendar
            </Link>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            {event ? event.title : 'Event Check-In'}
          </h1>
          {event && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {new Date(event.startTime).toLocaleString()} - {event.location}
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <button 
            className="flex items-center gap-2 px-4 py-2 border border-secondary-600 text-secondary-600 text-xs font-semibold rounded hover:bg-secondary-50 transition-colors"
            onClick={() => {
              // Basic CSV export
              if (!attendanceRecords) return;
              const csvContent = "data:text/csv;charset=utf-8," 
                + "Index,First Name,Last Name,Method,Time\n"
                + attendanceRecords.map((r: any) => `${r.userId?.sliitIndex},${r.userId?.firstName},${r.userId?.lastName},${r.method},${new Date(r.checkInTime).toLocaleString()}`).join("\n");
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute("download", `attendance_${event?.title || 'event'}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
          >
            <Download className="w-4 h-4" />
            Export Roster
          </button>
          <button className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white text-xs font-semibold rounded hover:bg-red-700 transition-colors shadow-sm">
            <StopCircle className="w-4 h-4" />
            End Session
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Left Column: Start Scanning CTA */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-8 flex flex-col items-center justify-center text-center shadow-sm">
            <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center mb-6">
              <ScanLine className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Scan Member QR Codes</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
              Each member has their own personal QR code (downloadable from their Profile page). Scan it here to mark their attendance for this session.
            </p>
            <Link to={`/events/${id}/scan`} className="btn-primary w-full justify-center py-3">
              <ScanLine className="w-4 h-4" /> Start Scanning
            </Link>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-sm">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Session Statistics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-4xl font-bold text-slate-900 dark:text-white">{attendanceCount}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Checked In</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-slate-400 dark:text-slate-500">{expectedCount}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Total Members</div>
              </div>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 mt-6 rounded-full h-2 overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${attendanceRate}%` }}></div>
            </div>
            <p className="text-xs font-semibold text-right mt-2 text-emerald-600">{attendanceRate}% Attendance Rate</p>
          </div>
        </div>

        {/* Right Column: Manual Check-in List */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm flex flex-col h-[700px]">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 sticky top-0 rounded-t-xl z-10">
            <div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Manual Check-In</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">For members unable to scan the QR code.</p>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-4 h-4" />
              <input 
                className="w-full pl-9 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-shadow"
                placeholder="Search members..." 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/60 sticky top-0 z-0 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Member Name</th>
                  <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Index</th>
                  <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {usersData?.data?.map((user: any) => {
                  const isCheckedIn = attendanceRecords?.some((r: any) => r.userId?._id === user._id);
                  
                  return (
                    <tr key={user._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group">
                      <td className="py-4 px-6 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                          {user.firstName?.[0]}{user.lastName?.[0]}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">{user.firstName} {user.lastName}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">{user.email}</div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-500 dark:text-slate-400">{user.sliitIndex}</td>
                      <td className="py-4 px-6">
                        {isCheckedIn ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-400 text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"></span>
                            Checked In
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500"></span>
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        {!isCheckedIn && (
                          <button 
                            onClick={() => handleManualCheckIn(user._id)}
                            disabled={manualCheckInMutation.isPending}
                            className="bg-primary-500 text-white hover:bg-primary-600 transition-colors text-xs font-semibold px-4 py-1.5 rounded disabled:opacity-50"
                          >
                            Check In
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
