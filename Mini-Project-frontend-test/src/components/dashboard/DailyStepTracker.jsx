import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Footprints, Plus, RefreshCw } from 'lucide-react';
import { trackingService } from '../../services/trackingService';
import { createClientUuid, formatLocalDate, getApiErrorMessage } from '../../config/apiConfig';

const DAILY_STEP_GOAL = 10000;

const buildSevenDayHistory = (rows, today) => {
  const totals = new Map((rows || []).map((row) => [row.date, Number(row.steps) || 0]));
  const end = new Date(`${today}T12:00:00`);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(end);
    date.setDate(end.getDate() - (6 - index));
    const dateKey = formatLocalDate(date);
    return { date: dateKey, steps: totals.get(dateKey) || 0 };
  });
};

export const DailyStepTracker = ({ onActivityLogged }) => {
  const { user } = useContext(AuthContext);
  const [today, setToday] = useState(() => formatLocalDate());
  const [steps, setSteps] = useState(0);
  const [entry, setEntry] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [history, setHistory] = useState([]);
  const pendingRequestRef = useRef(null);

  const loadToday = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const start = new Date(`${today}T12:00:00`);
      start.setDate(start.getDate() - 6);
      const [dailyResult, historyRows] = await Promise.all([
        trackingService.getDailySteps(today),
        trackingService.getStepHistory(formatLocalDate(start), today),
      ]);
      setSteps(Number(dailyResult.steps) || 0);
      setHistory(buildSevenDayHistory(historyRows, today));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load step totals.'));
    } finally {
      setLoading(false);
    }
  }, [today, user?.id]);

  useEffect(() => {
    pendingRequestRef.current = null;
    setSteps(0);
    setHistory([]);
    setEntry('');
  }, [user?.id]);

  useEffect(() => {
    const refreshDate = () => setToday(formatLocalDate());
    window.addEventListener('focus', refreshDate);
    return () => window.removeEventListener('focus', refreshDate);
  }, []);

  useEffect(() => {
    loadToday();
  }, [loadToday]);

  const addSteps = async (event) => {
    event.preventDefault();
    const amount = Number(entry);
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 100000) {
      setError('Enter a whole number between 1 and 100,000.');
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');
    try {
      if (
        !pendingRequestRef.current ||
        pendingRequestRef.current.steps !== amount ||
        pendingRequestRef.current.date !== today
      ) {
        pendingRequestRef.current = {
          id: createClientUuid('steps'),
          steps: amount,
          date: today,
        };
      }
      await trackingService.logActivity({
        steps: amount,
        distance: Math.round(amount * 0.00075 * 100) / 100,
        duration: 0,
        date: today,
        clientRequestId: pendingRequestRef.current.id,
      });
      pendingRequestRef.current = null;
      setEntry('');
      setNotice(`${amount.toLocaleString()} steps saved to your daily log.`);
      await loadToday();
      onActivityLogged?.();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Steps could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  const progress = Math.min(100, (steps / DAILY_STEP_GOAL) * 100);
  const remaining = Math.max(0, DAILY_STEP_GOAL - steps);

  return (
    <section
      className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 lg:p-6 space-y-4 shadow-lg shadow-black/20"
      aria-labelledby="daily-step-heading"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
            <Footprints size={20} />
          </div>
          <div>
            <h2 id="daily-step-heading" className="text-base font-bold text-white">
              Daily Step Tracker
            </h2>
            <p className="text-xs text-slate-400">Daily goal · 10,000 steps / day</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadToday}
          disabled={loading || saving}
          aria-label="Refresh steps"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-50 transition"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-3xl font-black text-white tabular-nums">
            {loading ? '—' : steps.toLocaleString()}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">Steps logged today ({today})</p>
        </div>
        <p className="text-sm font-bold text-cyan-300 tabular-nums">{Math.round(progress)}%</p>
      </div>

      <div
        className="h-3 rounded-full bg-slate-900 border border-white/10 overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={DAILY_STEP_GOAL}
        aria-valuenow={Math.min(steps, DAILY_STEP_GOAL)}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-cyan-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="text-xs text-slate-300">
        {loading
          ? 'Loading today’s progress…'
          : remaining > 0
            ? `${remaining.toLocaleString()} steps remaining toward daily goal.`
            : 'Daily step goal reached!'}
      </p>

      <form onSubmit={addSteps} className="flex flex-col sm:flex-row gap-2">
        <label className="sr-only" htmlFor="daily-step-entry">
          Steps to add
        </label>
        <input
          id="daily-step-entry"
          type="number"
          min="1"
          max="100000"
          step="1"
          inputMode="numeric"
          value={entry}
          onChange={(e) => setEntry(e.target.value)}
          placeholder="Add steps (e.g. 1500)"
          className="min-w-0 flex-1 bg-[#0b1120] border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          disabled={saving || loading || !entry.trim()}
          className="inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition"
        >
          <Plus size={15} /> {saving ? 'Saving…' : 'Log Steps'}
        </button>
      </form>

      {error && <p role="alert" className="text-xs text-rose-200 bg-rose-500/15 border border-rose-400/30 rounded-lg p-2">{error}</p>}
      {notice && <p role="status" className="text-xs text-emerald-200 bg-emerald-500/15 border border-emerald-400/30 rounded-lg p-2">{notice}</p>}

      <div className="border-t border-white/10 pt-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Last 7 Days</h3>
          <span className="text-[11px] text-slate-500">From daily logs</span>
        </div>
        {history.map((day) => {
          const pct = Math.min(100, (day.steps / DAILY_STEP_GOAL) * 100);
          const label = new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          });
          return (
            <div key={day.date} className="grid grid-cols-[6rem_1fr_auto] items-center gap-3">
              <span className="text-[11px] font-medium text-slate-300">{label}</span>
              <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-[11px] font-semibold text-slate-200 tabular-nums">
                {day.steps.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DailyStepTracker;
