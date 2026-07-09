import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { RefreshCw, StopCircle, Download, ArrowLeft, Search } from 'lucide-react';
import apiClient from '../api/client';
import { useUsers } from '../hooks/useAuth';
import { useEventAttendance, useManualCheckIn } from '../hooks/useAttendance';
import { useEvent } from '../hooks/useEvents';

export default function EventQRPage() {
  const { id } = useParams<{ id: string }>();
  const [token, setToken] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState(15); // 15 seconds as per controller default
  const [searchQuery, setSearchQuery] = useState('');

  const { data: event } = useEvent(id!);
  const { data: attendanceRecords } = useEventAttendance(id!);
  const { data: usersData } = useUsers({ limit: 1000, search: searchQuery || undefined });
  const manualCheckInMutation = useManualCheckIn();

  const fetchToken = async () => {
    try {
      const response = await apiClient.get(`/attendance/event/${id}/qr`);
      setToken(response.data.token);
      setError('');
      setTimeLeft(15);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch QR token');
    }
  };

  useEffect(() => {
    fetchToken();
    const tokenInterval = setInterval(fetchToken, 14000); // Refresh slightly before 15s expiry
    return () => clearInterval(tokenInterval);
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [token]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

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
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
            <ArrowLeft className="w-4 h-4" />
            <Link to="/calendar" className="text-xs font-semibold uppercase tracking-wider hover:underline">
              Back to Calendar
            </Link>
          </div>
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-white tracking-tight">
            {event ? event.title : 'Event Check-In'}
          </h1>
          {event && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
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
        {/* Left Column: QR Code Display */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-8 flex flex-col items-center justify-center relative overflow-hidden shadow-sm">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#001c3a 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>
            
            <h3 className="text-xl font-semibold text-zinc-900 dark:text-white text-center mb-2 relative z-10">Scan to Check-In</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center mb-8 relative z-10">Ask members to scan this code using their app.</p>
            
            {/* Always white — QR codes need a light background to stay scannable regardless of theme */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 relative z-10 mb-8 flex items-center justify-center">
              {error ? (
                <div className="w-64 h-64 flex items-center justify-center text-red-500 text-center p-4">
                  <p>{error}</p>
                </div>
              ) : token ? (
                <QRCodeSVG value={token} size={250} level="H" />
              ) : (
                <div className="w-64 h-64 flex items-center justify-center text-zinc-400 dark:text-zinc-500">
                  <RefreshCw className="w-8 h-8 animate-spin" />
                </div>
              )}
            </div>
            
            <div className="flex items-center justify-between w-full relative z-10 px-4">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Token Expires In</span>
                <span className="text-xl text-primary-600 font-bold">{formatTime(timeLeft)}</span>
              </div>
              <button onClick={fetchToken} className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold rounded transition-colors">
                <RefreshCw className="w-4 h-4" />
                Refresh Now
              </button>
            </div>
          </div>
          
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-4">Session Statistics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-4xl font-bold text-zinc-900 dark:text-white">{attendanceCount}</div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400">Checked In</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-zinc-400 dark:text-zinc-500">{expectedCount}</div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400">Total Members</div>
              </div>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 mt-6 rounded-full h-2 overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${attendanceRate}%` }}></div>
            </div>
            <p className="text-xs font-semibold text-right mt-2 text-emerald-600">{attendanceRate}% Attendance Rate</p>
          </div>
        </div>

        {/* Right Column: Manual Check-in List */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm flex flex-col h-[700px]">
          <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-white dark:bg-zinc-900 sticky top-0 rounded-t-xl z-10">
            <div>
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-white">Manual Check-In</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">For members unable to scan the QR code.</p>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 w-4 h-4" />
              <input 
                className="w-full pl-9 pr-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-shadow"
                placeholder="Search members..." 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            <table className="w-full text-left border-collapse">
              <thead className="bg-zinc-50 dark:bg-zinc-800/60 sticky top-0 z-0 border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="py-3 px-6 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Member Name</th>
                  <th className="py-3 px-6 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Index</th>
                  <th className="py-3 px-6 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-6 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
                {usersData?.data?.map((user: any) => {
                  const isCheckedIn = attendanceRecords?.some((r: any) => r.userId?._id === user._id);
                  
                  return (
                    <tr key={user._id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors group">
                      <td className="py-4 px-6 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-600 dark:text-zinc-300">
                          {user.firstName?.[0]}{user.lastName?.[0]}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-zinc-900 dark:text-white">{user.firstName} {user.lastName}</div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400">{user.email}</div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm text-zinc-500 dark:text-zinc-400">{user.sliitIndex}</td>
                      <td className="py-4 px-6">
                        {isCheckedIn ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-400 text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"></span>
                            Checked In
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500"></span>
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
