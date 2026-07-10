import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ScanLine, Search, Calendar as CalendarIcon, MapPin } from 'lucide-react';
import { useEvents } from '../hooks/useEvents';

const TYPE_BADGE: Record<string, string> = {
  meeting: 'badge-info',
  project_session: 'badge-brand',
  social: 'badge-neutral',
};

export default function ScannerPage() {
  const [search, setSearch] = useState('');
  const { data: events, isLoading } = useEvents();

  const upcoming = useMemo(() => {
    const now = Date.now();
    const cutoff = now - 60 * 60 * 1000; // include sessions that started up to 1h ago
    return (events || [])
      .filter((ev) => new Date(ev.endTime).getTime() >= cutoff)
      .filter((ev) => ev.title.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [events, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Mark Attendance</h1>
        <p className="text-slate-500 dark:text-zinc-400 mt-1 text-sm">
          Choose a meeting or project session to start scanning members' personal QR codes.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 w-4 h-4" />
        <input
          className="input-field pl-9"
          placeholder="Search sessions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="card text-center py-12 text-slate-400 dark:text-zinc-600">Loading sessions...</div>
      ) : upcoming.length === 0 ? (
        <div className="card text-center py-12 text-slate-400 dark:text-zinc-600">
          <CalendarIcon className="w-8 h-8 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No upcoming meetings or project sessions found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {upcoming.map((ev) => (
            <div key={ev._id} className="card-interactive flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-900 dark:text-white">{ev.title}</h3>
                <span className={TYPE_BADGE[ev.type] || 'badge-neutral'}>{ev.type.replace('_', ' ')}</span>
              </div>
              <div className="text-sm text-slate-500 dark:text-zinc-400 space-y-1">
                <p className="flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
                  {new Date(ev.startTime).toLocaleString()}
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {ev.location}
                </p>
              </div>
              <Link to={`/events/${ev._id}/scan`} className="btn-primary justify-center mt-2">
                <ScanLine className="w-4 h-4" /> Mark Attendance
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
