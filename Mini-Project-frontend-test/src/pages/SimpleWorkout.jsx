import React, { useCallback, useEffect, useState } from 'react';
import { SIMPLE_WORKOUT_FOCUSES, simpleWorkoutService } from '../services/simpleWorkoutService';
import { ActivityIllustration, PostureVisualizer2D } from '../components/common/PostureVisualizer2D';
import { AddToDailyModal } from '../components/common/AddToDailyModal';
import { Modal } from '../components/common/Modal';
import { formatDurationSeconds, formatTimerClock, getApiErrorMessage } from '../config/apiConfig';
import {
  Activity,
  Award,
  Backpack,
  CalendarPlus,
  CheckCircle2,
  Eye,
  Flame,
  Pause,
  Play,
  Settings,
  SkipForward,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';

export const SimpleWorkout = () => {
  const [selectedFocus, setSelectedFocus] = useState('CORE');
  const [exercises, setExercises] = useState([]);
  const [streak, setStreak] = useState({ current: 0, best: 0, completedToday: false });
  const [settings, setSettings] = useState({
    work_sec: 40,
    rest_sec: 30,
    silent_mode: 0,
    haptic_enabled: 1,
    wake_lock_enabled: 1,
    timezone: 'UTC',
  });
  const [sessions, setSessions] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [backpackProgress, setBackpackProgress] = useState({});
  const [weeklyVolume, setWeeklyVolume] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Active Interactive Session State
  const [activeSession, setActiveSession] = useState(null);
  const [sessionSets, setSessionSets] = useState([]);
  const [setInputs, setSetInputs] = useState({});
  const [sessionNotes, setSessionNotes] = useState('');
  const [timerPhase, setTimerPhase] = useState('work'); // 'work' | 'rest'
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(40);
  const [finishingSession, setFinishingSession] = useState(false);

  // Backpack Form
  const [packWeight, setPackWeight] = useState('20');
  const [packNote, setPackNote] = useState('');
  const [savingPack, setSavingPack] = useState(false);

  // Modals
  const [postureDrill, setPostureDrill] = useState(null);
  const [dailyDrill, setDailyDrill] = useState(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [libRes, streakRes, settingsRes, sessRes, packRes, volRes] = await Promise.allSettled([
        simpleWorkoutService.getLibrary(selectedFocus),
        simpleWorkoutService.getStreak(),
        simpleWorkoutService.getSettings(),
        simpleWorkoutService.getSessions({ limit: 8 }),
        simpleWorkoutService.getBackpackProgress(),
        simpleWorkoutService.getVolumeProgress(),
      ]);

      if (libRes.status === 'fulfilled') setExercises(libRes.value.exercises || []);
      if (streakRes.status === 'fulfilled') setStreak(streakRes.value);
      if (settingsRes.status === 'fulfilled' && settingsRes.value) {
        setSettings(settingsRes.value);
        if (!activeSession) setSecondsLeft(settingsRes.value.work_sec || 40);
      }
      if (sessRes.status === 'fulfilled') {
        setSessions(sessRes.value.sessions || []);
        setNextCursor(sessRes.value.nextCursor || null);
      }
      if (packRes.status === 'fulfilled') setBackpackProgress(packRes.value.progress || {});
      if (volRes.status === 'fulfilled') setWeeklyVolume(volRes.value.weeklyVolume || {});
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load Simple Workout data.'));
    } finally {
      setLoading(false);
    }
  }, [selectedFocus]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Live interval countdown timer
  useEffect(() => {
    if (!timerRunning || !activeSession) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        if (settings.haptic_enabled && navigator.vibrate) {
          try { navigator.vibrate([120, 60, 120]); } catch {}
        }
        const nextPhase = timerPhase === 'work' ? 'rest' : 'work';
        setTimerPhase(nextPhase);
        return nextPhase === 'work' ? settings.work_sec || 40 : settings.rest_sec || 30;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, activeSession, timerPhase, settings.work_sec, settings.rest_sec, settings.haptic_enabled]);

  // Screen Wake Lock while active timer runs
  useEffect(() => {
    if (!timerRunning || !settings.wake_lock_enabled || !('wakeLock' in navigator)) {
      return undefined;
    }
    let sentinel = null;
    navigator.wakeLock.request('screen').then((s) => { sentinel = s; }).catch(() => {});
    return () => {
      if (sentinel) sentinel.release().catch(() => {});
    };
  }, [timerRunning, settings.wake_lock_enabled]);

  const handleStartDrillSession = async () => {
    setError('');
    setNotice('');
    try {
      const res = await simpleWorkoutService.startSession(selectedFocus);
      setActiveSession(res.session);
      setSessionSets(res.sets || []);
      const initialInputs = {};
      (res.sets || []).forEach((s) => {
        const defaultNum = parseInt(String(s.target_reps || '10'), 10);
        initialInputs[s.id] = {
          reps: Number.isFinite(defaultNum) ? defaultNum : 10,
          weight: '',
        };
      });
      setSetInputs(initialInputs);
      setTimerPhase('work');
      setSecondsLeft(settings.work_sec || 40);
      setTimerRunning(true);
      setNotice(`Started ${selectedFocus} Daily Drill session.`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not start drill session.'));
    }
  };

  const handleUpdateSet = async (setRow, status) => {
    if (!activeSession) return;
    const input = setInputs[setRow.id] || {};
    const reps = input.reps !== '' && input.reps !== undefined ? Number(input.reps) : null;
    const weight = input.weight !== '' && input.weight !== undefined ? Number(input.weight) : null;

    try {
      const res = await simpleWorkoutService.updateSet(activeSession.id, {
        exerciseId: setRow.exercise_id,
        setNumber: setRow.set_number,
        actualReps: Number.isFinite(reps) ? Math.round(reps) : null,
        actualWeightLbs: Number.isFinite(weight) ? weight : null,
        status,
        restSec: settings.rest_sec || 30,
      });
      setSessionSets((prev) =>
        prev.map((item) => (item.id === setRow.id ? { ...item, ...res.set } : item))
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update set.'));
    }
  };

  const handleFinishSession = async () => {
    if (!activeSession || finishingSession) return;
    setFinishingSession(true);
    setError('');
    try {
      const res = await simpleWorkoutService.finishSession(activeSession.id, sessionNotes);
      setTimerRunning(false);
      setNotice(
        `Session finished (${formatDurationSeconds(res.session?.duration_sec || 0)}) · Daily Drill streak: ${res.streak} day(s)!`
      );
      setActiveSession(null);
      setSessionSets([]);
      setSessionNotes('');
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not finish drill session.'));
    } finally {
      setFinishingSession(false);
    }
  };

  const handleLogBackpack = async (e) => {
    e.preventDefault();
    const weight = Number(packWeight);
    if (!Number.isFinite(weight) || weight <= 0 || weight > 500) {
      setError('Backpack weight must be between 0.1 and 500 lbs.');
      return;
    }
    setSavingPack(true);
    setError('');
    try {
      await simpleWorkoutService.logBackpack({
        focus: selectedFocus,
        weightLbs: weight,
        note: packNote.trim() || undefined,
      });
      setPackNote('');
      setNotice(`Logged ${weight} lbs backpack load for ${selectedFocus}.`);
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not log backpack load.'));
    } finally {
      setSavingPack(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const updated = await simpleWorkoutService.updateSettings({
        workSec: Number(settings.work_sec),
        restSec: Number(settings.rest_sec),
        silentMode: Boolean(settings.silent_mode),
        hapticEnabled: Boolean(settings.haptic_enabled),
        wakeLockEnabled: Boolean(settings.wake_lock_enabled),
        timezone: settings.timezone,
      });
      setSettings(updated);
      setShowSettingsModal(false);
      setNotice('Timer and drill settings saved.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update settings.'));
    }
  };

  const loadMoreSessions = async () => {
    if (!nextCursor) return;
    try {
      const res = await simpleWorkoutService.getSessions({ limit: 8, cursor: nextCursor });
      setSessions((prev) => [...prev, ...(res.sessions || [])]);
      setNextCursor(res.nextCursor || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load older sessions.'));
    }
  };

  const totalWeeklyVolume = Object.values(weeklyVolume).reduce((sum, v) => sum + Number(v || 0), 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Zap size={14} /> Daily Drills
          </span>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-0.5">
            Simple Workout — Daily Drill Engine
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Structured CORE, LEGS, UPPER &amp; MOBILITY drills with live work/rest intervals, 3D posture models, backpack logs, and streak history.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#111829] border border-white/15 hover:bg-white/10 text-xs font-bold text-slate-200"
          >
            <Settings size={14} /> Timer Settings
          </button>
          {!activeSession && (
            <button
              type="button"
              onClick={handleStartDrillSession}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white text-xs font-bold shadow-lg shadow-orange-500/20"
            >
              <Play size={14} /> Start {selectedFocus} Session
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl p-3 text-xs font-medium">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 rounded-xl p-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} /> {notice}
        </div>
      )}

      {/* Streak & Volume Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-300 grid place-items-center">
            <Flame size={20} />
          </span>
          <div>
            <p className="text-xs text-slate-400 font-semibold">Daily Drill Streak</p>
            <p className="text-2xl font-black text-white">
              {streak.current} day(s) <span className="text-xs font-semibold text-slate-500">(Best: {streak.best})</span>
            </p>
          </div>
        </div>

        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 grid place-items-center">
            <Award size={20} />
          </span>
          <div>
            <p className="text-xs text-slate-400 font-semibold">Logged Load Volume</p>
            <p className="text-2xl font-black text-white">{Math.round(totalWeeklyVolume)} lbs·reps</p>
          </div>
        </div>

        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 grid place-items-center">
            {settings.silent_mode ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </span>
          <div>
            <p className="text-xs text-slate-400 font-semibold">Interval Config</p>
            <p className="text-sm font-extrabold text-white">
              {settings.work_sec}s Work / {settings.rest_sec}s Rest
            </p>
          </div>
        </div>
      </div>

      {/* Active Interactive Drill Player */}
      {activeSession && (
        <section className="bg-emerald-500/10 border-2 border-emerald-400/40 rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                Active Session · {activeSession.focus}
              </span>
              <h2 className="text-xl font-black text-white mt-0.5">
                Live Interval &amp; Set Logger
              </h2>
            </div>

            <div className="flex items-center gap-3 bg-[#0b1120] border border-emerald-400/30 rounded-2xl px-4 py-2.5">
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  {timerPhase === 'work' ? 'Work Interval' : 'Rest Interval'}
                </p>
                <p className="text-2xl font-black font-mono text-white">
                  {formatTimerClock(secondsLeft)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTimerRunning((v) => !v)}
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white"
                aria-label={timerRunning ? 'Pause timer' : 'Resume timer'}
              >
                {timerRunning ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = timerPhase === 'work' ? 'rest' : 'work';
                  setTimerPhase(next);
                  setSecondsLeft(next === 'work' ? settings.work_sec : settings.rest_sec);
                }}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200"
                title="Switch Work/Rest phase"
              >
                <SkipForward size={16} />
              </button>
            </div>
          </div>

          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {sessionSets.map((s) => {
              const input = setInputs[s.id] || { reps: '', weight: '' };
              const done = s.status === 'COMPLETED';
              const skipped = s.status === 'SKIPPED';
              return (
                <div
                  key={s.id}
                  className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                    done
                      ? 'border-emerald-400/40 bg-emerald-500/10'
                      : skipped
                        ? 'border-white/10 bg-[#0b1120] opacity-60'
                        : 'border-white/10 bg-[#0b1120]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">
                      {s.name} · Set {s.set_number}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Target: {s.target_reps} · Status: <strong className="text-slate-200">{s.status}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={input.reps}
                      onChange={(e) =>
                        setSetInputs((prev) => ({
                          ...prev,
                          [s.id]: { ...prev[s.id], reps: e.target.value },
                        }))
                      }
                      placeholder="Reps"
                      className="w-20 px-2.5 py-1.5 bg-[#111829] border border-white/15 rounded-lg text-xs text-white"
                    />
                    <input
                      type="number"
                      min={0}
                      max={2000}
                      step="0.5"
                      value={input.weight}
                      onChange={(e) =>
                        setSetInputs((prev) => ({
                          ...prev,
                          [s.id]: { ...prev[s.id], weight: e.target.value },
                        }))
                      }
                      placeholder="lbs"
                      className="w-20 px-2.5 py-1.5 bg-[#111829] border border-white/15 rounded-lg text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateSet(s, 'COMPLETED')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      Complete
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateSet(s, 'SKIPPED')}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-emerald-400/20">
            <input
              type="text"
              maxLength={500}
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="Optional session notes (e.g. felt strong on core holds)…"
              className="flex-1 px-3.5 py-2.5 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white"
            />
            <button
              type="button"
              disabled={finishingSession}
              onClick={handleFinishSession}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white text-xs font-bold"
            >
              {finishingSession ? 'Finishing…' : 'Finish & Save Streak'}
            </button>
          </div>
        </section>
      )}

      {/* Focus Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {SIMPLE_WORKOUT_FOCUSES.map((focus) => {
          const active = selectedFocus === focus.id;
          return (
            <button
              key={focus.id}
              type="button"
              onClick={() => setSelectedFocus(focus.id)}
              className={`p-4 rounded-2xl border text-left transition ${
                active
                  ? 'bg-gradient-to-br from-cyan-500/20 to-indigo-500/15 border-cyan-400/50 shadow-lg'
                  : 'bg-[#111829] border-white/10 hover:border-white/25'
              }`}
            >
              <p className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">
                {focus.id}
              </p>
              <p className="text-sm font-bold text-white mt-0.5">{focus.title}</p>
              <p className="text-[11px] text-slate-400 mt-1">{focus.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Drills Grid */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-white">
          {selectedFocus} Daily Drills ({loading ? '…' : exercises.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exercises.map((ex) => {
            const normalized = {
              name: ex.name,
              category: `${ex.focus} Drill`,
              trainingCategory: 'Home Workouts',
              instructions: ex.description,
              description: ex.description,
              defaultSets: ex.target_sets || 3,
              defaultReps: parseInt(String(ex.target_reps || '10'), 10) || 10,
              type: 'drill',
            };
            return (
              <article
                key={ex.id}
                className="bg-[#111829]/95 border border-white/10 hover:border-cyan-400/40 rounded-2xl p-4 shadow-xl flex flex-col justify-between gap-4 transition"
              >
                <div className="space-y-3">
                  <ActivityIllustration activity={normalized} stageIndex={1} />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300">
                      {ex.focus}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {ex.is_silent_safe ? 'Silent-safe' : 'Dynamic impact'}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">{ex.name}</h3>
                    <p className="text-xs font-semibold text-cyan-300 mt-0.5">
                      {ex.target_sets} sets × {ex.target_reps}
                    </p>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{ex.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setPostureDrill(normalized)}
                    className="py-2 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Eye size={13} /> 3D Pose
                  </button>
                  <button
                    type="button"
                    onClick={() => setDailyDrill(normalized)}
                    className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <CalendarPlus size={13} /> Add Daily
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Backpack Log & Past Simple Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center gap-2">
            <Backpack size={18} className="text-indigo-400" />
            <h2 className="text-base font-bold text-white">
              Backpack Load Log ({selectedFocus})
            </h2>
          </div>
          <form onSubmit={handleLogBackpack} className="flex flex-col sm:flex-row gap-2">
            <input
              type="number"
              min="0.1"
              max="500"
              step="0.5"
              required
              value={packWeight}
              onChange={(e) => setPackWeight(e.target.value)}
              placeholder="lbs"
              className="w-full sm:w-28 px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white"
            />
            <input
              type="text"
              maxLength={200}
              value={packNote}
              onChange={(e) => setPackNote(e.target.value)}
              placeholder="Note (e.g. textbooks)"
              className="flex-1 px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white"
            />
            <button
              type="submit"
              disabled={savingPack}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
            >
              {savingPack ? 'Saving…' : 'Log Pack'}
            </button>
          </form>

          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {(backpackProgress[selectedFocus] || []).length ? (
              backpackProgress[selectedFocus].map((entry) => (
                <div
                  key={entry.id}
                  className="flex justify-between text-xs p-2.5 rounded-xl bg-[#0b1120] border border-white/10"
                >
                  <span className="font-semibold text-slate-200">
                    {entry.weight} lbs {entry.note ? `· ${entry.note}` : ''}
                  </span>
                  <span className="text-slate-400">
                    {new Date(entry.date).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">No backpack loads logged for {selectedFocus} yet.</p>
            )}
          </div>
        </section>

        <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Activity size={18} className="text-emerald-400" /> Simple Workout History
            </h2>
          </div>

          {sessions.length ? (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0b1120] border border-white/10 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">{s.focus} Session</p>
                    <p className="text-slate-400">
                      {new Date(s.started_at).toLocaleString()}
                      {s.notes ? ` · "${s.notes}"` : ''}
                    </p>
                  </div>
                  <span className="font-bold text-emerald-300 shrink-0">
                    {s.finished_at ? formatDurationSeconds(s.duration_sec) : 'In Progress'}
                  </span>
                </div>
              ))}
              {nextCursor && (
                <button
                  type="button"
                  onClick={loadMoreSessions}
                  className="w-full py-2 text-xs font-bold text-indigo-300 bg-indigo-500/15 hover:bg-indigo-500/25 rounded-xl"
                >
                  Load Older Sessions
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Start and finish a drill session above to see your history here.</p>
          )}
        </section>
      </div>

      {/* Modals */}
      <Modal
        isOpen={Boolean(postureDrill)}
        onClose={() => setPostureDrill(null)}
        title={postureDrill?.name || 'Drill Posture'}
      >
        {postureDrill && <PostureVisualizer2D activity={postureDrill} />}
      </Modal>

      <AddToDailyModal
        isOpen={Boolean(dailyDrill)}
        onClose={() => setDailyDrill(null)}
        activity={dailyDrill}
      />

      <Modal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        title="Simple Workout Timer Settings"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Work Seconds (5–600)</label>
              <input
                type="number"
                min={5}
                max={600}
                value={settings.work_sec}
                onChange={(e) => setSettings((s) => ({ ...s, work_sec: e.target.value }))}
                className="w-full px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Rest Seconds (5–600)</label>
              <input
                type="number"
                min={5}
                max={600}
                value={settings.rest_sec}
                onChange={(e) => setSettings((s) => ({ ...s, rest_sec: e.target.value }))}
                className="w-full px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-sm text-white"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(settings.silent_mode)}
              onChange={(e) => setSettings((s) => ({ ...s, silent_mode: e.target.checked ? 1 : 0 }))}
            />
            Silent Mode
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(settings.haptic_enabled)}
              onChange={(e) => setSettings((s) => ({ ...s, haptic_enabled: e.target.checked ? 1 : 0 }))}
            />
            Haptic Vibration Alerts (mobile/APK)
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(settings.wake_lock_enabled)}
              onChange={(e) => setSettings((s) => ({ ...s, wake_lock_enabled: e.target.checked ? 1 : 0 }))}
            />
            Keep Screen Awake During Active Drills
          </label>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white text-xs font-bold"
          >
            Save Timer Settings
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default SimpleWorkout;
