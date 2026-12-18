import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { WorkoutContext } from '../context/WorkoutContext';
import { useLiveGps } from '../hooks/useLiveGps';
import { trackingService } from '../services/trackingService';
import { simpleWorkoutService } from '../services/simpleWorkoutService';
import {
  TRAINING_CATEGORIES,
  createClientUuid,
  formatLocalDate,
  formatTimerClock,
  getApiErrorMessage,
} from '../config/apiConfig';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Footprints,
  Info,
  MapPin,
  Navigation,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Timer,
} from 'lucide-react';

function RouteSvg({ points }) {
  if (!points || points.length < 2) {
    return (
      <div className="h-52 rounded-xl border border-dashed border-white/15 bg-[#0a0f1d] flex flex-col items-center justify-center text-center px-4">
        <Navigation size={24} className="text-cyan-400 mb-2" />
        <p className="text-xs font-bold text-white">Live GPS Route Canvas</p>
        <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
          Start tracking and move outdoors (at least 4 meters between readings) to draw your real-time coordinate trail.
        </p>
      </div>
    );
  }

  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(0.0001, maxLat - minLat);
  const lngSpan = Math.max(0.0001, maxLng - minLng);

  const width = 420;
  const height = 210;
  const pad = 22;

  const coords = points.map((p) => {
    const x = pad + ((p.lng - minLng) / lngSpan) * (width - pad * 2);
    const y = height - pad - ((p.lat - minLat) / latSpan) * (height - pad * 2);
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  });

  const pathD = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const start = coords[0];
  const end = coords[coords.length - 1];

  return (
    <div className="rounded-xl border border-white/10 bg-[#0a0f1d] p-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 block">
        <defs>
          <pattern id="kinetiq-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#1e293b" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={width} height={height} rx="12" fill="url(#kinetiq-grid)" />
        <path d={pathD} fill="none" stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={start.x} cy={start.y} r="6" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
        <circle cx={end.x} cy={end.y} r="7" fill="#10b981" stroke="#ffffff" strokeWidth="2.5" />
      </svg>
      <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5 px-1">
        <span>Start point (orange) · Current position (emerald)</span>
        <span>{points.length} GPS samples</span>
      </div>
    </div>
  );
}

export const LiveTracker = () => {
  const { user } = useContext(AuthContext);
  const { sessions, logSession } = useContext(WorkoutContext);

  const gps = useLiveGps();

  // GPS Outdoor Stopwatch
  const [gpsRunning, setGpsRunning] = useState(false);
  const [gpsSeconds, setGpsSeconds] = useState(0);
  const [manualSteps, setManualSteps] = useState('');
  const [gpsSaving, setGpsSaving] = useState(false);
  const [gpsFeedback, setGpsFeedback] = useState({ type: '', text: '' });
  const gpsReqIdRef = useRef(createClientUuid('gpslog'));

  // Today step summary
  const todayStr = formatLocalDate();
  const [todayStepsTotal, setTodayStepsTotal] = useState(null);

  // Drill Timer
  const [drills, setDrills] = useState([]);
  const [selectedActivityName, setSelectedActivityName] = useState('Brisk Conditioning Session');
  const [selectedCategory, setSelectedCategory] = useState(user?.trainingCategory || 'General Fitness');
  const [drillRunning, setDrillRunning] = useState(false);
  const [drillSeconds, setDrillSeconds] = useState(0);
  const [setsCount, setSetsCount] = useState(0);
  const [repsCount, setRepsCount] = useState(0);
  const [markCompleteToday, setMarkCompleteToday] = useState(true);
  const [drillSaving, setDrillSaving] = useState(false);
  const [drillFeedback, setDrillFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    trackingService
      .getDailySteps(todayStr)
      .then((res) => setTodayStepsTotal(res.steps ?? 0))
      .catch(() => {});

    simpleWorkoutService
      .getLibrary()
      .then((res) => setDrills(Array.isArray(res?.exercises) ? res.exercises : []))
      .catch(() => {});
  }, [todayStr]);

  useEffect(() => {
    if (!gpsRunning) return undefined;
    const id = setInterval(() => setGpsSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [gpsRunning]);

  useEffect(() => {
    if (!drillRunning) return undefined;
    const id = setInterval(() => setDrillSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [drillRunning]);

  const handleStartGps = () => {
    setGpsFeedback({ type: '', text: '' });
    const started = gps.startWatching();
    if (started) setGpsRunning(true);
  };

  const handlePauseGps = () => {
    gps.pauseWatching();
    setGpsRunning(false);
  };

  const handleResetGps = () => {
    gps.resetTrack();
    setGpsRunning(false);
    setGpsSeconds(0);
    setManualSteps('');
    setGpsFeedback({ type: '', text: '' });
    gpsReqIdRef.current = createClientUuid('gpslog');
  };

  const handleSaveGpsLog = async (e) => {
    e.preventDefault();
    if (gpsSaving) return;
    setGpsFeedback({ type: '', text: '' });

    const estimatedSteps = Math.round(gps.distanceKm * 1300);
    const cleanSteps =
      manualSteps.trim() !== '' ? Number(manualSteps) : estimatedSteps;
    const cleanDurationMins = Math.max(gpsSeconds > 0 ? 1 : 0, Math.round(gpsSeconds / 60));

    if (!Number.isFinite(cleanSteps) || cleanSteps < 0 || cleanSteps > 100000) {
      setGpsFeedback({ type: 'error', text: 'Steps must be between 0 and 100,000.' });
      return;
    }
    if (cleanSteps === 0 && gps.distanceKm <= 0 && cleanDurationMins === 0) {
      setGpsFeedback({
        type: 'error',
        text: 'Track movement, enter steps, or run the timer before saving.',
      });
      return;
    }

    gps.pauseWatching();
    setGpsRunning(false);
    setGpsSaving(true);

    try {
      const result = await trackingService.logActivity({
        steps: Math.round(cleanSteps),
        distance: Math.round(gps.distanceKm * 100) / 100,
        duration: cleanDurationMins,
        date: todayStr,
        clientRequestId: gpsReqIdRef.current,
      });
      if (typeof result?.todaySteps === 'number') {
        setTodayStepsTotal(result.todaySteps);
      }
      setGpsFeedback({
        type: 'success',
        text: `Saved ${Math.round(cleanSteps).toLocaleString()} steps & ${gps.distanceKm.toFixed(2)} km to backend activity logs.`,
      });
      gpsReqIdRef.current = createClientUuid('gpslog');
    } catch (err) {
      setGpsFeedback({
        type: 'error',
        text: getApiErrorMessage(err, 'Could not save outdoor activity log.'),
      });
    } finally {
      setGpsSaving(false);
    }
  };

  const handleSaveDrillSession = async () => {
    if (drillSaving) return;
    setDrillRunning(false);
    setDrillFeedback({ type: '', text: '' });

    const cleanName = selectedActivityName.trim();
    if (!cleanName) {
      setDrillFeedback({ type: 'error', text: 'Please enter or choose an activity name.' });
      return;
    }

    setDrillSaving(true);
    try {
      await logSession({
        name: cleanName,
        category: selectedCategory,
        trainingCategory: selectedCategory,
        type: 'Live Timed Drill',
        date: todayStr,
        durationSecs: Math.max(1, drillSeconds),
        sets: setsCount || 1,
        reps: repsCount || 1,
        clientSessionId: createClientUuid('livetimer'),
        markTodayComplete: markCompleteToday,
      });
      setDrillFeedback({
        type: 'success',
        text: `Logged "${cleanName}" (${formatTimerClock(Math.max(1, drillSeconds))}) to your workout sessions.`,
      });
      setDrillSeconds(0);
      setSetsCount(0);
      setRepsCount(0);
    } catch (err) {
      setDrillFeedback({
        type: 'error',
        text: getApiErrorMessage(err, 'Could not save workout session.'),
      });
    } finally {
      setDrillSaving(false);
    }
  };

  const lastPoint = gps.points.length > 0 ? gps.points[gps.points.length - 1] : null;
  const recentSessions = useMemo(() => sessions.slice(0, 5), [sessions]);

  const gpsBadge = {
    idle: ['Ready (Permission Asked on Start)', 'bg-white/5 text-slate-300 border-white/15'],
    requesting: ['Requesting GPS Permission...', 'bg-amber-500/15 text-amber-200 border-amber-400/30'],
    active: ['GPS Active', 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'],
    paused: ['GPS Paused', 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30'],
    denied: ['Permission Denied', 'bg-rose-500/15 text-rose-200 border-rose-400/30'],
    unavailable: ['GPS Unavailable', 'bg-rose-500/15 text-rose-200 border-rose-400/30'],
    error: ['GPS Timeout / Error', 'bg-amber-500/15 text-amber-200 border-amber-400/30'],
  }[gps.permissionState] || ['Unknown', 'bg-white/5 text-slate-300 border-white/15'];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <Compass size={14} /> Real-Time Session &amp; GPS Telemetry
          </span>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white mt-1">
            Live Activity Tracker
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track outdoor movement via device GPS (with explicit permission) or time structured drills and save directly to your account.
          </p>
        </div>

        <div className="bg-[#111829] border border-white/10 rounded-xl px-4 py-2.5 shadow-lg flex items-center gap-3 self-start">
          <Footprints size={18} className="text-cyan-400" />
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">Steps Logged Today</p>
            <p className="text-lg font-extrabold text-white">
              {todayStepsTotal !== null ? todayStepsTotal.toLocaleString() : '—'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* GPS Outdoor Panel */}
        <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <MapPin size={18} className="text-cyan-400" />
              Outdoor GPS Route &amp; Steps
            </h2>
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${gpsBadge[1]}`}>
              {gpsBadge[0]}
            </span>
          </div>

          {gps.errorMsg && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs flex items-start gap-2">
              <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-400" />
              <span>{gps.errorMsg}</span>
            </div>
          )}

          {gpsFeedback.text && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                gpsFeedback.type === 'error'
                  ? 'bg-rose-500/15 border-rose-400/30 text-rose-200'
                  : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
              }`}
            >
              {gpsFeedback.type === 'error' ? (
                <AlertTriangle size={15} className="shrink-0 mt-0.5 text-rose-400" />
              ) : (
                <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-400" />
              )}
              <span>{gpsFeedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-[#0a0f1d] border border-white/10 rounded-xl p-3">
              <p className="text-[11px] font-bold text-slate-400 uppercase">Elapsed</p>
              <p className="text-xl font-mono font-extrabold text-white mt-0.5">
                {formatTimerClock(gpsSeconds)}
              </p>
            </div>
            <div className="bg-[#0a0f1d] border border-white/10 rounded-xl p-3">
              <p className="text-[11px] font-bold text-slate-400 uppercase">Distance</p>
              <p className="text-xl font-mono font-extrabold text-emerald-400 mt-0.5">
                {gps.distanceKm.toFixed(2)} km
              </p>
            </div>
            <div className="bg-[#0a0f1d] border border-white/10 rounded-xl p-3">
              <p className="text-[11px] font-bold text-slate-400 uppercase">Speed</p>
              <p className="text-xl font-mono font-extrabold text-cyan-300 mt-0.5">
                {gps.currentSpeedKmh !== null ? `${gps.currentSpeedKmh}` : '0.0'} km/h
              </p>
            </div>
          </div>

          <RouteSvg points={gps.points} />

          {lastPoint && (
            <div className="text-[11px] font-mono text-slate-400 flex flex-wrap justify-between gap-2 bg-[#0a0f1d] px-3 py-2 rounded-lg border border-white/10">
              <span>
                Lat {lastPoint.lat.toFixed(5)}, Lng {lastPoint.lng.toFixed(5)}
              </span>
              {gps.accuracyMeters !== null && <span>Accuracy: ±{gps.accuracyMeters} m</span>}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {gpsRunning || gps.permissionState === 'active' || gps.permissionState === 'requesting' ? (
              <button
                type="button"
                onClick={handlePauseGps}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Pause size={15} /> Pause GPS
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartGps}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Play size={15} /> {gpsSeconds > 0 ? 'Resume GPS' : 'Start GPS Tracking'}
              </button>
            )}
            <button
              type="button"
              onClick={handleResetGps}
              className="py-2.5 px-3.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-bold flex items-center gap-1"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          <form onSubmit={handleSaveGpsLog} className="pt-3 border-t border-white/10 space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Steps to Log (leave blank to estimate ~1,300 steps/km from GPS distance)
              </label>
              <input
                type="number"
                min={0}
                max={100000}
                value={manualSteps}
                onChange={(e) => setManualSteps(e.target.value)}
                placeholder={`Estimated from GPS: ${Math.round(gps.distanceKm * 1300)} steps`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] focus:border-cyan-400 outline-none text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <button
              type="submit"
              disabled={gpsSaving}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Save size={15} />
              {gpsSaving ? 'Saving to Backend...' : 'Save Outdoor Activity to Daily Log'}
            </button>
          </form>

          <div className="bg-[#0a0f1d] border border-white/10 rounded-xl p-3 flex items-start gap-2 text-[11px] text-slate-400">
            <Info size={14} className="shrink-0 mt-0.5 text-cyan-400" />
            <span>
              Backend note: <code className="text-slate-200">POST /api/logs</code> saves steps, distance (km), and duration on the server.
            </span>
          </div>
        </section>

        {/* Timed Drill / Workout Panel */}
        <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Timer size={18} className="text-orange-400" />
              Timed Exercise &amp; Drill Logger
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">
              POST /api/workout-sessions
            </span>
          </div>

          {drillFeedback.text && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                drillFeedback.type === 'error'
                  ? 'bg-rose-500/15 border-rose-400/30 text-rose-200'
                  : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
              }`}
            >
              {drillFeedback.type === 'error' ? (
                <AlertTriangle size={15} className="shrink-0 mt-0.5 text-rose-400" />
              ) : (
                <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-400" />
              )}
              <span>{drillFeedback.text}</span>
            </div>
          )}

          <div className="bg-gradient-to-br from-indigo-500/15 to-cyan-500/10 border border-indigo-400/25 rounded-2xl p-5 text-center space-y-3">
            <p className="text-4xl font-mono font-black text-white tracking-tight">
              {formatTimerClock(drillSeconds)}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setDrillRunning((r) => !r)}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 ${
                  drillRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-500'
                }`}
              >
                {drillRunning ? <><Pause size={14} /> Pause Timer</> : <><Play size={14} /> Start Timer</>}
              </button>
              <button
                type="button"
                onClick={() => setSetsCount((s) => s + 1)}
                className="px-3 py-2 rounded-xl bg-[#0a0f1d] border border-white/15 hover:bg-white/10 text-slate-200 text-xs font-bold flex items-center gap-1"
              >
                <Plus size={13} /> Set ({setsCount})
              </button>
              <button
                type="button"
                onClick={() => setRepsCount((r) => r + 5)}
                className="px-3 py-2 rounded-xl bg-[#0a0f1d] border border-white/15 hover:bg-white/10 text-slate-200 text-xs font-bold flex items-center gap-1"
              >
                <Plus size={13} /> +5 Reps ({repsCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrillRunning(false);
                  setDrillSeconds(0);
                  setSetsCount(0);
                  setRepsCount(0);
                }}
                className="px-3 py-2 rounded-xl bg-[#0a0f1d] border border-white/15 hover:bg-white/10 text-slate-300 text-xs font-bold"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {drills.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Quick Pick from Backend Simple Workout Drills
                </label>
                <select
                  onChange={(e) => {
                    if (e.target.value) setSelectedActivityName(e.target.value);
                  }}
                  defaultValue=""
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] text-sm text-white outline-none focus:border-indigo-400"
                >
                  <option value="">-- Choose a drill (optional) --</option>
                  {drills.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.focus} · {d.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Session Name *</label>
                <input
                  type="text"
                  maxLength={120}
                  value={selectedActivityName}
                  onChange={(e) => setSelectedActivityName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] focus:border-indigo-400 outline-none text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] text-sm text-white outline-none focus:border-indigo-400"
                >
                  {TRAINING_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={markCompleteToday}
                onChange={(e) => setMarkCompleteToday(e.target.checked)}
                className="rounded border-white/20 text-emerald-500"
              />
              Mark today complete and increment daily workout streak
            </label>

            <button
              type="button"
              disabled={drillSaving}
              onClick={handleSaveDrillSession}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Save size={15} />
              {drillSaving ? 'Saving Session...' : 'Finish & Save Timed Workout Session'}
            </button>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Latest Logged Workout Sessions
            </h3>
            {recentSessions.length === 0 ? (
              <p className="text-xs text-slate-400">No sessions recorded yet.</p>
            ) : (
              <div className="space-y-1.5">
                {recentSessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between text-xs bg-[#0a0f1d] border border-white/10 rounded-xl px-3 py-2"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-white truncate block">{s.name}</span>
                      <span className="text-[11px] text-slate-400">
                        {s.date} · {s.category}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-emerald-300 shrink-0">
                      {formatTimerClock(s.durationSecs || 0)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default LiveTracker;
