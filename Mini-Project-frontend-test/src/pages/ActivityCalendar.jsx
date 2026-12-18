import React, { useContext, useEffect, useMemo, useState } from 'react';
import { WorkoutContext } from '../context/WorkoutContext';
import { trackingService } from '../services/trackingService';
import { AddToDailyModal } from '../components/common/AddToDailyModal';
import {
  TRAINING_CATEGORIES,
  formatDurationSeconds,
  formatLocalDate,
  getApiErrorMessage,
} from '../config/apiConfig';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Footprints,
  RefreshCw,
} from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const ActivityCalendar = () => {
  const { sessions, loading, sessionsError, refreshWorkoutData } = useContext(WorkoutContext);

  const todayStr = formatLocalDate();
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [stepHistory, setStepHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [streakUpdating, setStreakUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const monthBounds = useMemo(() => {
    const y = viewMonth.getFullYear();
    const m = viewMonth.getMonth();
    const first = new Date(y, m, 1);
    const last = new Date(y, m + 1, 0);
    return {
      fromDate: formatLocalDate(first),
      toDate: formatLocalDate(last),
      year: y,
      month: m,
      daysInMonth: last.getDate(),
      firstWeekday: first.getDay(),
    };
  }, [viewMonth]);

  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    trackingService
      .getStepHistory(monthBounds.fromDate, monthBounds.toDate)
      .then((rows) => {
        if (active) setStepHistory(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (active) setStepHistory([]);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => { active = false; };
  }, [monthBounds.fromDate, monthBounds.toDate]);

  const filteredSessions = useMemo(() => {
    if (categoryFilter === 'All') return sessions;
    return sessions.filter((s) => {
      const cat = String(s.trainingCategory || s.category || '').toLowerCase();
      return cat.includes(categoryFilter.toLowerCase());
    });
  }, [sessions, categoryFilter]);

  const sessionsByDate = useMemo(() => {
    const map = {};
    filteredSessions.forEach((s) => {
      if (!s.date) return;
      (map[s.date] = map[s.date] || []).push(s);
    });
    return map;
  }, [filteredSessions]);

  const stepsByDate = useMemo(() => {
    const map = {};
    stepHistory.forEach((row) => {
      if (row?.date) map[row.date] = row;
    });
    return map;
  }, [stepHistory]);

  const calendarCells = useMemo(() => {
    const cells = [];
    for (let i = 0; i < monthBounds.firstWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= monthBounds.daysInMonth; d++) {
      const mm = String(monthBounds.month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const iso = `${monthBounds.year}-${mm}-${dd}`;
      cells.push({ day: d, date: iso });
    }
    return cells;
  }, [monthBounds]);

  const selectedDaySessions = sessionsByDate[selectedDate] || [];
  const selectedDaySteps = stepsByDate[selectedDate] || null;

  const handleCompleteToday = async () => {
    setStreakUpdating(true);
    setStatusMessage({ type: '', text: '' });
    try {
      const res = await trackingService.completeWorkout(todayStr);
      setStatusMessage({
        type: 'success',
        text: `Workout completion synced for ${todayStr}. Current streak: ${res.streak ?? 1} day(s).`,
      });
      await refreshWorkoutData();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: getApiErrorMessage(err, 'Could not mark today complete.'),
      });
    } finally {
      setStreakUpdating(false);
    }
  };

  const monthLabel = viewMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <CalendarIcon size={14} /> Schedule &amp; Training History
          </span>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white mt-1">
            Activity Calendar
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Inspect daily workouts, schedule exercises onto specific dates, and review your step and calorie logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={streakUpdating}
            onClick={handleCompleteToday}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <CheckCircle2 size={15} />
            {streakUpdating ? 'Updating...' : 'Complete Today Streak'}
          </button>
          <button
            type="button"
            onClick={() => setScheduleOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:brightness-110 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <CalendarPlus size={15} /> Add Activity on {selectedDate}
          </button>
          <button
            type="button"
            onClick={refreshWorkoutData}
            className="px-3 py-2.5 rounded-xl bg-[#111829] border border-white/15 hover:bg-white/10 text-slate-200 text-xs font-bold flex items-center gap-1"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {(statusMessage.text || sessionsError) && (
        <div
          className={`p-3.5 rounded-xl border text-sm flex items-start gap-2.5 ${
            statusMessage.type === 'error' || sessionsError
              ? 'bg-rose-500/15 border-rose-400/30 text-rose-200'
              : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
          }`}
        >
          {statusMessage.type === 'error' || sessionsError ? (
            <AlertTriangle size={17} className="shrink-0 mt-0.5 text-rose-400" />
          ) : (
            <CheckCircle2 size={17} className="shrink-0 mt-0.5 text-emerald-400" />
          )}
          <span>{statusMessage.text || sessionsError}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-4 shadow-xl flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-400 mr-2">Filter Category:</span>
        {['All', ...TRAINING_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              categoryFilter === cat
                ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white'
                : 'bg-[#0a0f1d] border border-white/10 text-slate-300 hover:bg-white/5'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white">{monthLabel}</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                className="p-2 rounded-lg border border-white/15 hover:bg-white/10 text-slate-200"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedDate(todayStr);
                }}
                className="px-3 py-1.5 rounded-lg border border-white/15 hover:bg-white/10 text-xs font-bold text-slate-200"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                className="p-2 rounded-lg border border-white/15 hover:bg-white/10 text-slate-200"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAYS.map((day) => (
              <div key={day} className="text-[11px] font-extrabold text-slate-500 py-1 uppercase">
                {day}
              </div>
            ))}
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-16 sm:h-20 rounded-xl bg-white/[0.02]" />;
              }
              const daySessions = sessionsByDate[cell.date] || [];
              const dayStepRow = stepsByDate[cell.date];
              const isSelected = selectedDate === cell.date;
              const isToday = todayStr === cell.date;

              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => setSelectedDate(cell.date)}
                  className={`h-16 sm:h-20 rounded-xl p-1.5 sm:p-2 border text-left flex flex-col justify-between transition ${
                    isSelected
                      ? 'border-orange-400 bg-orange-500/15 ring-2 ring-orange-400/25'
                      : isToday
                        ? 'border-cyan-400/50 bg-cyan-500/10 hover:bg-cyan-500/20'
                        : 'border-white/10 bg-[#0a0f1d] hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-extrabold ${
                        isSelected ? 'text-orange-300' : isToday ? 'text-cyan-300' : 'text-slate-200'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {daySessions.length > 0 && (
                      <span className="h-2 w-2 rounded-full bg-emerald-400" title={`${daySessions.length} session(s)`} />
                    )}
                  </div>

                  <div className="space-y-0.5 w-full overflow-hidden">
                    {daySessions.length > 0 && (
                      <span className="block truncate text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        {daySessions.length} Drill{daySessions.length > 1 ? 's' : ''}
                      </span>
                    )}
                    {dayStepRow?.steps > 0 && (
                      <span className="block truncate text-[10px] font-semibold text-cyan-300">
                        {Number(dayStepRow.steps).toLocaleString()} st
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Detail Panel */}
        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Selected Date
              </span>
              <h3 className="text-lg font-extrabold text-white">{selectedDate}</h3>
            </div>
            <button
              type="button"
              onClick={() => setScheduleOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold flex items-center gap-1"
            >
              <CalendarPlus size={13} /> Add
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-[#0a0f1d] border border-white/10 rounded-xl p-3">
              <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                <Footprints size={12} className="text-cyan-400" /> Steps
              </p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                {historyLoading
                  ? '...'
                  : selectedDaySteps?.steps
                    ? Number(selectedDaySteps.steps).toLocaleString()
                    : '0'}
              </p>
            </div>
            <div className="bg-[#0a0f1d] border border-white/10 rounded-xl p-3">
              <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                <Clock size={12} className="text-orange-400" /> Sessions
              </p>
              <p className="text-lg font-extrabold text-white mt-0.5">
                {loading ? '...' : selectedDaySessions.length}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Scheduled / Logged Activities
            </h4>
            {selectedDaySessions.length === 0 ? (
              <div className="p-5 rounded-xl border border-dashed border-white/15 bg-[#0a0f1d] text-center">
                <p className="text-xs font-semibold text-slate-300">
                  No workout sessions on {selectedDate}.
                </p>
                <button
                  type="button"
                  onClick={() => setScheduleOpen(true)}
                  className="mt-2.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold"
                >
                  Add Activity for {selectedDate}
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {selectedDaySessions.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl border border-white/10 bg-[#0a0f1d] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-white">{s.name}</span>
                      <span className="text-[11px] font-mono font-bold text-emerald-300">
                        {formatDurationSeconds(s.durationSecs)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {s.trainingCategory || s.category} · {s.sets || 0} sets · {s.reps || 0} reps
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <AddToDailyModal
        isOpen={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        defaultDate={selectedDate}
        activity={{
          name: 'Daily Scheduled Training',
          trainingCategory: 'General Fitness',
          defaultSets: 3,
          defaultReps: 10,
          defaultMinutes: 20,
        }}
      />
    </div>
  );
};

export default ActivityCalendar;
