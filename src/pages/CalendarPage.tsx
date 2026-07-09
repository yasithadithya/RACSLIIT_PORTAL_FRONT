import { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useEvents, useDeleteEvent } from '../hooks/useEvents';
import { useAuthStore } from '../store/authStore';
import CreateEventModal from '../components/CreateEventModal';
import { Plus, Trash2, Edit2, Info, Rss, Copy, Check } from 'lucide-react';
import { useSocket } from '../contexts/SocketContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';

function SubscribeCalendarButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['calendar-token'],
    queryFn: async () => {
      const res = await apiClient.get('/users/me/calendar-token');
      return res.data as { token: string; feedUrl: string };
    },
    enabled: isOpen,
  });

  const handleCopy = async () => {
    if (!data?.feedUrl) return;
    await navigator.clipboard.writeText(data.feedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="btn-ghost flex items-center gap-2">
        <Rss className="w-4 h-4" /> Subscribe
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-zinc-900 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 p-4 z-30">
          <h4 className="font-bold text-zinc-900 dark:text-white mb-1 text-sm">Subscribe to this calendar</h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
            Add this feed URL to Google Calendar, Outlook, or any app that supports iCal subscriptions.
          </p>
          {isLoading ? (
            <p className="text-xs text-zinc-400 dark:text-zinc-500">Loading link...</p>
          ) : (
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={data?.feedUrl || ''}
                className="input-field text-xs flex-1"
                onFocus={(e) => e.target.select()}
              />
              <button onClick={handleCopy} className="btn-ghost p-2" title="Copy link">
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CalendarPage() {
  const { hasPermission } = useAuthStore();
  const queryClient = useQueryClient();
  const socket = useSocket();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [viewingEvent, setViewingEvent] = useState<any>(null);

  // Custom date range for fetching
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const { data: eventsData } = useEvents(dateRange.start ? dateRange : undefined);
  const deleteMutation = useDeleteEvent();

  // Real-time calendar updates via the shared socket connection
  useEffect(() => {
    if (!socket) return;

    const handleCalendarUpdated = () => {
      // Just invalidate the events query to refetch, it's safer and ensures consistency
      queryClient.invalidateQueries({ queryKey: ['events'] });
    };

    socket.on('calendarUpdated', handleCalendarUpdated);

    return () => {
      socket.off('calendarUpdated', handleCalendarUpdated);
    };
  }, [socket, queryClient]);

  const canCreate = hasPermission('events', 'create');

  const formattedEvents = eventsData?.map((ev: any) => {
    let color = '#3b82f6'; // default blue (meeting)
    if (ev.type === 'project_session') color = '#10b981'; // emerald
    if (ev.type === 'social') color = '#8b5cf6'; // violet

    return {
      id: ev._id,
      title: ev.title,
      start: ev.startTime,
      end: ev.endTime,
      backgroundColor: color,
      borderColor: color,
      extendedProps: {
        ...ev
      }
    };
  }) || [];

  const handleDatesSet = (info: any) => {
    setDateRange({
      start: info.startStr,
      end: info.endStr
    });
  };

  const handleDateClick = (info: any) => {
    if (!canCreate) return;
    setSelectedDate(info.dateStr);
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  const handleEventClick = (info: any) => {
    setViewingEvent(info.event.extendedProps);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Club Calendar</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">View and manage upcoming events, meetings, and project milestones.</p>
        </div>
        <div className="flex items-center gap-2">
          <SubscribeCalendarButton />
          {canCreate && (
            <button
              onClick={() => { setSelectedDate(''); setSelectedEvent(null); setIsModalOpen(true); }}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Event
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
        <div className="xl:col-span-3 card p-2">
          <div className="calendar-container p-4">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
              }}
              events={formattedEvents}
              height="80vh"
              datesSet={handleDatesSet}
              dateClick={handleDateClick}
              eventClick={handleEventClick}
              dayMaxEvents={true}
              nowIndicator={true}
            />
          </div>
        </div>

        <div className="xl:col-span-1 space-y-6">
          <div className="card">
            <h3 className="font-bold text-zinc-900 dark:text-white mb-4">Legend</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                <div className="w-4 h-4 rounded-full bg-blue-500"></div> Meeting
              </div>
              <div className="flex items-center gap-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                <div className="w-4 h-4 rounded-full bg-emerald-500"></div> Project Session
              </div>
              <div className="flex items-center gap-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                <div className="w-4 h-4 rounded-full bg-violet-500"></div> Social Event
              </div>
            </div>
          </div>

          {viewingEvent ? (
            <div className="card border-2 border-primary-100 dark:border-primary-500/30">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-lg text-zinc-900 dark:text-white">{viewingEvent.title}</h3>
                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                  viewingEvent.type === 'project_session' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400' :
                  viewingEvent.type === 'social' ? 'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-400' :
                  'bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-400'
                }`}>
                  {viewingEvent.type.replace('_', ' ')}
                </span>
              </div>

              <div className="space-y-3 text-sm mb-6">
                <p className="text-zinc-600 dark:text-zinc-400"><span className="font-medium text-zinc-900 dark:text-white">Start:</span> {new Date(viewingEvent.startTime).toLocaleString()}</p>
                <p className="text-zinc-600 dark:text-zinc-400"><span className="font-medium text-zinc-900 dark:text-white">End:</span> {new Date(viewingEvent.endTime).toLocaleString()}</p>
                <p className="text-zinc-600 dark:text-zinc-400"><span className="font-medium text-zinc-900 dark:text-white">Location:</span> {viewingEvent.location}</p>
                {viewingEvent.avenue && (
                  <p className="text-zinc-600 dark:text-zinc-400"><span className="font-medium text-zinc-900 dark:text-white">Avenue:</span> {viewingEvent.avenue}</p>
                )}
                {viewingEvent.description && (
                  <p className="text-zinc-600 dark:text-zinc-400 mt-2">{viewingEvent.description}</p>
                )}
              </div>

              {canCreate && (
                <div className="flex gap-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    onClick={() => { setSelectedEvent(viewingEvent); setIsModalOpen(true); }}
                    className="flex-1 btn-ghost justify-center py-2"
                  >
                    <Edit2 className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this event?')) {
                        deleteMutation.mutate(viewingEvent._id, {
                          onSuccess: () => setViewingEvent(null)
                        });
                      }
                    }}
                    disabled={deleteMutation.isPending}
                    className="flex-1 btn-ghost text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 justify-center py-2"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="card text-center py-12 text-zinc-400 dark:text-zinc-600">
              <Info className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Click on any event in the calendar to view its details.</p>
            </div>
          )}
        </div>
      </div>

      <CreateEventModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedEvent(null); }}
        eventToEdit={selectedEvent}
        defaultDate={selectedDate}
      />
    </div>
  );
}
