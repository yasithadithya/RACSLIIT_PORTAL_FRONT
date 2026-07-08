import { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useEvents, useDeleteEvent } from '../hooks/useEvents';
import { useAuthStore } from '../store/authStore';
import CreateEventModal from '../components/CreateEventModal';
import { Plus, Trash2, Edit2, Info } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';

export default function CalendarPage() {
  const { hasPermission, token } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [viewingEvent, setViewingEvent] = useState<any>(null);
  
  // Custom date range for fetching
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const { data: eventsData } = useEvents(dateRange.start ? dateRange : undefined);
  const deleteMutation = useDeleteEvent();

  // Socket.IO Setup for real-time calendar updates
  useEffect(() => {
    let socket: Socket;
    if (token) {
      socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
        auth: { token }
      });

      socket.on('calendarUpdated', () => {
        // Just invalidate the events query to refetch, it's safer and ensures consistency
        queryClient.invalidateQueries({ queryKey: ['events'] });
      });
    }

    return () => {
      if (socket) socket.disconnect();
    };
  }, [token, queryClient]);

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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Club Calendar</h1>
          <p className="text-slate-500 mt-1">View and manage upcoming events, meetings, and project milestones.</p>
        </div>
        {canCreate && (
          <button 
            onClick={() => { setSelectedDate(''); setSelectedEvent(null); setIsModalOpen(true); }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Event
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
        <div className="xl:col-span-3 card p-2 bg-white">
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
            <h3 className="font-bold text-slate-900 mb-4">Legend</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                <div className="w-4 h-4 rounded-full bg-blue-500"></div> Meeting
              </div>
              <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                <div className="w-4 h-4 rounded-full bg-emerald-500"></div> Project Session
              </div>
              <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                <div className="w-4 h-4 rounded-full bg-violet-500"></div> Social Event
              </div>
            </div>
          </div>

          {viewingEvent ? (
            <div className="card border-2 border-primary-100">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-lg text-slate-900">{viewingEvent.title}</h3>
                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                  viewingEvent.type === 'project_session' ? 'bg-emerald-100 text-emerald-800' :
                  viewingEvent.type === 'social' ? 'bg-violet-100 text-violet-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {viewingEvent.type.replace('_', ' ')}
                </span>
              </div>
              
              <div className="space-y-3 text-sm mb-6">
                <p className="text-slate-600"><span className="font-medium text-slate-900">Start:</span> {new Date(viewingEvent.startTime).toLocaleString()}</p>
                <p className="text-slate-600"><span className="font-medium text-slate-900">End:</span> {new Date(viewingEvent.endTime).toLocaleString()}</p>
                <p className="text-slate-600"><span className="font-medium text-slate-900">Location:</span> {viewingEvent.location}</p>
                {viewingEvent.avenue && (
                  <p className="text-slate-600"><span className="font-medium text-slate-900">Avenue:</span> {viewingEvent.avenue}</p>
                )}
                {viewingEvent.description && (
                  <p className="text-slate-600 mt-2">{viewingEvent.description}</p>
                )}
              </div>

              {canCreate && (
                <div className="flex gap-2 pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => { setSelectedEvent(viewingEvent); setIsModalOpen(true); }}
                    className="flex-1 btn-ghost flex items-center justify-center gap-2 py-2"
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
                    className="flex-1 btn-ghost text-red-600 hover:text-red-700 hover:bg-red-50 flex items-center justify-center gap-2 py-2"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="card text-center py-12 text-slate-400">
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
