import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';
import { io, Socket } from 'socket.io-client';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const { user } = useAuthStore();
  const [_socket, setSocket] = useState<Socket | null>(null);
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
      
      // Initialize Socket.io connection with auth token
      const token = localStorage.getItem('accessToken');
      const newSocket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
        auth: { token }
      });
      setSocket(newSocket);

      // Listen for notifications
      newSocket.on('notification', (data: any) => {
        setNotifications((prev) => [data, ...prev]);
        setToast(data.message);
        setTimeout(() => setToast(null), 5000);
      });

      newSocket.on('newNotification', (data: any) => {
        setNotifications((prev) => [data, ...prev]);
        setToast(data.message);
        setTimeout(() => setToast(null), 5000);
      });

      // General broadcasts
      newSocket.on('projectStatusUpdated', (data: any) => {
        setToast(`Project Status Updated: ${data.status}`);
        setTimeout(() => setToast(null), 5000);
      });

      newSocket.on('bookingUpdated', (data: any) => {
        setToast(`Booking ${data.status}`);
        setTimeout(() => setToast(null), 5000);
      });

      return () => {
        newSocket.disconnect();
      };
    }
  }, [user]);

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
        <div className="fixed bottom-4 right-4 bg-primary-600 text-white px-6 py-3 rounded shadow-lg z-50 animate-bounce">
          {toast}
        </div>
      )}

      <button 
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-secondary-100 hover:text-white focus:outline-none"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 w-80 mt-2 bg-white rounded-md shadow-lg overflow-hidden z-20 border border-gray-200">
          <div className="flex items-center justify-between px-4 py-2 bg-gray-100 border-b">
            <h3 className="text-sm font-semibold text-gray-800">Notifications</h3>
            <button 
              onClick={() => markAsRead('all')}
              className="text-xs text-primary-600 hover:underline"
            >
              Mark all read
            </button>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-sm text-gray-500 text-center">No notifications</p>
            ) : (
              notifications.map((n) => (
                <div 
                  key={n._id} 
                  className={`px-4 py-3 border-b hover:bg-gray-50 cursor-pointer ${n.read ? 'opacity-60' : 'bg-blue-50'}`}
                  onClick={() => {
                    if (!n.read) markAsRead(n._id);
                    setShowDropdown(false);
                  }}
                >
                  <p className="text-sm text-gray-800">{n.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{new Date(n.createdAt).toLocaleTimeString()}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
