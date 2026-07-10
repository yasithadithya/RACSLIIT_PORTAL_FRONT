import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';
import { useSocket } from '../contexts/SocketContext';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const { user } = useAuthStore();
  const socket = useSocket();
  const [toast, setToast] = useState<string | null>(null);

  const fetchNotifications = async () => {
    try {
      const res = await apiClient.get('/notifications');
      setNotifications(res.data);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  useEffect(() => {
    if (!socket) return;

    // Listen for notifications
    const handleNotification = (data: any) => {
      setNotifications((prev) => [data, ...prev]);
      setToast(data.message);
      setTimeout(() => setToast(null), 5000);
    };

    socket.on('notification', handleNotification);
    socket.on('newNotification', handleNotification);

    // General broadcasts
    socket.on('projectStatusUpdated', (data: any) => {
      setToast(`Project Status Updated: ${data.status}`);
      setTimeout(() => setToast(null), 5000);
    });

    socket.on('bookingUpdated', (data: any) => {
      setToast(`Booking ${data.status}`);
      setTimeout(() => setToast(null), 5000);
    });

    return () => {
      socket.off('notification', handleNotification);
      socket.off('newNotification', handleNotification);
      socket.off('projectStatusUpdated');
      socket.off('bookingUpdated');
    };
  }, [socket]);

  const markAsRead = async (id: string) => {
    try {
      await apiClient.patch(`/notifications/${id}/read`);
      if (id === 'all') {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
      } else {
        setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
      }
    } catch (error) {
      console.error('Failed to mark read', error);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      {/* Toast Notification (Floating) */}
      {toast && (
        <div className="fixed bottom-4 right-4 bg-primary-600 text-white px-5 py-3 rounded-xl shadow-lg shadow-primary-600/20 z-50 text-sm font-medium">
          {toast}
        </div>
      )}

      <button
        onClick={() => setShowDropdown(!showDropdown)}
        aria-label="Notifications"
        className="btn-icon relative"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold leading-none text-white bg-red-600 rounded-full ring-2 ring-white dark:ring-zinc-900">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
          <div className="absolute right-0 top-full mt-2 w-96 bg-white dark:bg-zinc-900 rounded-lg shadow-lg shadow-slate-900/10 overflow-hidden z-20 border border-slate-200 dark:border-zinc-800">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-zinc-800/60 border-b border-slate-200 dark:border-zinc-800">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-100">Notifications</h3>
              <button
                onClick={() => markAsRead('all')}
                className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline"
              >
                Mark all read
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/80">
              {notifications.length === 0 ? (
                <p className="p-6 text-sm text-slate-400 dark:text-zinc-500 text-center">No notifications</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n._id}
                    className={`relative flex gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-zinc-800/60 cursor-pointer transition-colors ${!n.read ? 'bg-primary-50/40 dark:bg-primary-500/5' : ''}`}
                    onClick={() => {
                      if (!n.read) markAsRead(n._id);
                      setShowDropdown(false);
                    }}
                  >
                    {!n.read && <span className="absolute left-0 top-0 bottom-0 w-1 bg-primary-600" />}
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${!n.read ? 'bg-primary-100 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400' : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500'}`}>
                      <Bell size={15} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm text-slate-800 dark:text-zinc-200 ${!n.read ? 'font-semibold' : ''}`}>{n.message}</p>
                      <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
