import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { WorkoutContext } from '../context/WorkoutContext';
import { trackingService } from '../services/trackingService';
import { userDetailsService } from '../services/userDetailsService';
import { simpleWorkoutService } from '../services/simpleWorkoutService';
import { SUPPORTED_BACKEND_SPORTS } from '../services/workoutsService';
import { DISCIPLINE_MEDIA, getSportMedia } from '../utils/mediaCatalog';
import { MetricCard } from '../components/dashboard/MetricCard';
import { ActivityOverviewChart } from '../components/dashboard/ActivityOverviewChart';
import {
  createClientUuid,
  formatDurationSeconds,
  formatLocalDate,
  getApiErrorMessage,
} from '../config/apiConfig';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Dumbbell,
  Flame,
  HeartPulse,
  Home as HomeIcon,
  Medal,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';

const DAILY_STEP_GOAL = 10000;

export const Dashboard = () => {
  const { user, isAdmin } = useContext(AuthContext);
  const { sessions = [], activePlan, refreshWorkoutData } = useContext(WorkoutContext);

  const [today, setToday] = useState(() => formatLocalDate());
  const [metrics, setMetrics] = useState(null);
  const [todaySteps, setTodaySteps] = useState(0);
  const [bodyData, setBodyData] = useState(null);
  const [simpleStreak, setSimpleStreak] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [metricsError, setMetricsError] = useState('');
  const [completingToday, setCompletingToday] = useState(false);
  const [completeMsg, setCompleteMsg] = useState('');

  // Quick Daily Activity Run form (matching reference dashboard)
  const [runSteps, setRunSteps] = useState('');
  const [runDistance, setRunDistance] = useState('');
  const [savingRun, setSavingRun] = useState(false);
  const [runNotice, setRunNotice] = useState('');
  const [runError, setRunError] = useState('');

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setMetricsError('');
    try {
      const [statsRes, stepsRes, detailsRes, streakRes, boardRes] = await Promise.allSettled([
        trackingService.getDashboardMetrics(today),
        trackingService.getDailySteps(today),
        userDetailsService.getUserDetails(),
        simpleWorkoutService.getStreak(),
        trackingService.getLeaderboard(),
      ]);

      if (statsRes.status === 'fulfilled') {
        setMetrics(statsRes.value);
      } else {
        setMetricsError(getApiErrorMessage(statsRes.reason, 'Live account statistics unavailable.'));
      }
      if (stepsRes.status === 'fulfilled') setTodaySteps(Number(stepsRes.value?.steps) || 0);
      if (detailsRes.status === 'fulfilled') setBodyData(detailsRes.value);
      if (streakRes.status === 'fulfilled') setSimpleStreak(streakRes.value);
      if (boardRes.status === 'fulfilled') setLeaderboard(Array.isArray(boardRes.value) ? boardRes.value : []);
    } finally {
      setLoading(false);
    }
  }, [today, user?.id]);

  useEffect(() => {
    const syncDate = () => {
      const next = formatLocalDate();
      setToday((curr) => (curr === next ? curr : next));
    };
    window.addEventListener('focus', syncDate);
    return () => window.removeEventListener('focus', syncDate);
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleMarkTodayComplete = async () => {
    if (completingToday) return;
    setCompletingToday(true);
    setCompleteMsg('');
    try {
      const res = await trackingService.completeWorkout(today);
      setCompleteMsg(res.message || 'Workout completed for today!');
      await loadDashboardData();
    } catch (err) {
      setCompleteMsg(getApiErrorMessage(err, 'Could not mark today complete.'));
    } finally {
      setCompletingToday(false);
    }
  };

  const handleSaveDailyRun = async (e) => {
    e.preventDefault();
    if (savingRun) return;
    setRunError('');
    setRunNotice('');

    const cleanSteps = runSteps.trim() === '' ? 0 : Number(runSteps);
    const cleanDist = runDistance.trim() === '' ? 0 : Number(runDistance);

    if (!Number.isSafeInteger(cleanSteps) || cleanSteps < 0 || cleanSteps > 100000) {
      setRunError('Step count must be a whole number between 0 and 100,000.');
      return;
    }
    if (!Number.isFinite(cleanDist) || cleanDist < 0 || cleanDist > 300) {
      setRunError('Distance (km) must be between 0 and 300.');
      return;
    }
    if (cleanSteps === 0 && cleanDist === 0) {
      setRunError('Enter steps or distance run before saving.');
      return;
    }

    setSavingRun(true);
    try {
      await trackingService.logActivity({
        steps: cleanSteps,
        distance: Math.round(cleanDist * 100) / 100,
        duration: Math.max(5, Math.round(cleanDist * 7 + cleanSteps / 120)),
        date: today,
        clientRequestId: createClientUuid('run'),
      });
      setRunSteps('');
      setRunDistance('');
      setRunNotice(`Saved ${cleanSteps.toLocaleString()} steps & ${cleanDist.toFixed(1)} km to your daily log!`);
      await loadDashboardData();
      refreshWorkoutData();
    } catch (err) {
      setRunError(getApiErrorMessage(err, 'Could not save daily metrics.'));
    } finally {
      setSavingRun(false);
    }
  };

  const stepProgressPct = Math.min(100, Math.round((todaySteps / DAILY_STEP_GOAL) * 100));
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - stepProgressPct / 100);

  const todaysSessions = sessions.filter((s) => s.date === today);
  const upcomingSessions = sessions.filter((s) => s.date && s.date > today).slice(0, 5);
  const recentSessions = sessions.filter((s) => s.date && s.date <= today).slice(0, 6);

  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - index));
    const key = formatLocalDate(d);
    const daySessions = sessions.filter((s) => s.date === key);
    const totalSecs = daySessions.reduce((sum, s) => sum + (Number(s.durationSecs) || 0), 0);
    return {
      key,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      count: daySessions.length,
      minutes: Math.round(totalSecs / 60),
    };
  });

  const totalTrainingMinutes =
    metrics?.totalTrainingMinutes ??
    Math.round(sessions.reduce((sum, s) => sum + (Number(s.durationSecs) || 0), 0) / 60);

  const disciplineCards = [
    {
      title: 'Yoga & Flexibility',
      desc: 'Enter dynamic flows, posture holds, and recovery breathing programs.',
      cta: 'Launch Yoga Room',
      to: '/yoga',
      image: DISCIPLINE_MEDIA.yoga.image,
      icon: Sparkles,
      accentText: 'text-amber-400',
      borderHover: 'hover:border-amber-400/50',
      iconBg: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
      glow: 'from-amber-500/15 via-transparent to-transparent',
    },
    {
      title: 'Athletics & Sports',
      desc: 'Speed drills, cricket, badminton, track prep, and sport-specific practices.',
      cta: 'Launch Athletics Zone',
      to: '/sports',
      image: DISCIPLINE_MEDIA.sports.image,
      icon: Trophy,
      accentText: 'text-rose-400',
      borderHover: 'hover:border-rose-400/50',
      iconBg: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
      glow: 'from-rose-500/15 via-transparent to-transparent',
    },
    {
      title: 'Daily Home Circuits',
      desc: 'No-equipment quick bodyweight burn circuits and core structures.',
      cta: 'Launch Home Workouts',
      to: '/home-workouts',
      image: DISCIPLINE_MEDIA.home.image,
      icon: HomeIcon,
      accentText: 'text-indigo-400',
      borderHover: 'hover:border-indigo-400/50',
      iconBg: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
      glow: 'from-indigo-500/15 via-transparent to-transparent',
    },
    {
      title: 'Gym & Strength',
      desc: 'Weight training plans for building power, speed, and muscle splits.',
      cta: 'Launch Strength Studio',
      to: '/gym',
      image: DISCIPLINE_MEDIA.gym.image,
      icon: Dumbbell,
      accentText: 'text-emerald-400',
      borderHover: 'hover:border-emerald-400/50',
      iconBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
      glow: 'from-emerald-500/15 via-transparent to-transparent',
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-7">
      {/* Reference Welcome Banner + Circular Daily Goal Ring */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#131b31] via-[#10172a] to-[#1a1530] border border-white/10 rounded-3xl p-6 sm:p-7 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 shadow-2xl">
        <div className="pointer-events-none absolute -top-20 right-16 w-72 h-72 rounded-full bg-orange-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 w-72 h-72 rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="relative space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 text-[11px] font-bold"
              >
                <ShieldCheck size={12} /> Admin Console
              </Link>
            )}
            {bodyData?.metrics?.bmi && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-[11px] font-bold">
                BMI {bodyData.metrics.bmi} · {bodyData.metrics.dailyCalories ?? '—'} kcal/day
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            Welcome back, {user?.name || 'Athlete'}! 👋
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Pick a dedicated discipline below to enter its specialized 3D posture &amp; training environment.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              to="/exercises"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-lg shadow-orange-500/20 transition"
            >
              Browse All 3D Postures <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Circular Goal Progress Ring Card */}
        <div className="relative bg-[#0b1020]/90 border border-white/10 rounded-2xl px-5 py-4 flex items-center gap-4 shrink-0 w-full sm:w-auto">
          <div className="relative w-16 h-16 shrink-0 grid place-items-center">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="#1e293b"
                strokeWidth="5.5"
              />
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="url(#goalRingGrad)"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-700"
              />
              <defs>
                <linearGradient id="goalRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#facc15" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute text-xs font-black text-white tabular-nums">
              {stepProgressPct}%
            </span>
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              DAILY GOAL PROGRESS
            </p>
            <p className="text-base font-black text-white mt-0.5 tabular-nums">
              {todaySteps.toLocaleString()} / {DAILY_STEP_GOAL.toLocaleString()} steps
            </p>
            <p className="text-[11px] text-amber-300 font-semibold mt-0.5 flex items-center gap-1">
              <Flame size={12} className="text-orange-400" /> {metrics?.streak ?? 0} Day Streak
            </p>
          </div>
        </div>
      </section>

      {metricsError && (
        <div role="status" className="bg-amber-500/15 border border-amber-400/30 text-amber-200 rounded-xl p-3 text-xs font-medium">
          {metricsError}
        </div>
      )}

      {/* Select Discipline to Launch Page (4 Colorful Cards Matching Reference) */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400" />
            Select Discipline to Launch Page
          </h2>
          <Link to="/simple-workout" className="text-xs font-bold text-cyan-400 hover:text-cyan-300">
            Open Daily Drill Timer →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {disciplineCards.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className={`group relative overflow-hidden bg-[#111829]/95 border border-white/10 ${card.borderHover} rounded-2xl flex flex-col justify-between transition duration-300 hover:-translate-y-0.5 shadow-xl`}
            >
              {/* Top Reference Photo Preview */}
              <div className="relative h-28 overflow-hidden bg-slate-900">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-95 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111829] via-[#111829]/35 to-transparent" />
                <span
                  className={`absolute bottom-2.5 left-4 w-9 h-9 rounded-xl border grid place-items-center backdrop-blur-md ${card.iconBg}`}
                >
                  <card.icon size={17} />
                </span>
              </div>

              <div className="p-4 pt-2 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-base font-extrabold text-white">{card.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{card.desc}</p>
                </div>
                <span className={`text-xs font-extrabold flex items-center gap-1 ${card.accentText}`}>
                  {card.cta} <ArrowRight size={13} className="group-hover:translate-x-1 transition" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Reference Bottom Row: Log Daily Activity Run + Standings Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Log Daily Activity Run */}
        <section className="lg:col-span-7 bg-[#111829]/95 border border-white/10 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <ClipboardList size={18} className="text-rose-400" />
              Log Daily Activity Run
            </h2>
            <span className="text-[11px] font-bold text-slate-400">{today}</span>
          </div>

          <form onSubmit={handleSaveDailyRun} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label htmlFor="dash-steps" className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                STEP COUNT
              </label>
              <input
                id="dash-steps"
                type="number"
                min="0"
                max="100000"
                value={runSteps}
                onChange={(e) => setRunSteps(e.target.value)}
                placeholder="e.g. 5000"
                className="w-full bg-[#0a0f1d] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
              />
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="dash-dist" className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                DISTANCE RUN (KM)
              </label>
              <input
                id="dash-dist"
                type="number"
                min="0"
                max="300"
                step="0.1"
                value={runDistance}
                onChange={(e) => setRunDistance(e.target.value)}
                placeholder="e.g. 3.2"
                className="w-full bg-[#0a0f1d] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="sm:col-span-4">
              <button
                type="submit"
                disabled={savingRun}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-500 hover:brightness-110 disabled:opacity-60 text-white text-xs font-extrabold transition shadow-lg shadow-indigo-500/20"
              >
                {savingRun ? 'Saving…' : 'Save Daily Metrics'}
              </button>
            </div>
          </form>

          {runError && (
            <p role="alert" className="text-xs text-rose-200 bg-rose-500/15 border border-rose-400/30 rounded-xl p-2.5">
              {runError}
            </p>
          )}
          {runNotice && (
            <p role="status" className="text-xs text-emerald-200 bg-emerald-500/15 border border-emerald-400/30 rounded-xl p-2.5">
              {runNotice}
            </p>
          )}
        </section>

        {/* Standings Leaderboard */}
        <section className="lg:col-span-5 bg-[#111829]/95 border border-white/10 rounded-2xl p-5 sm:p-6 space-y-3.5 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Trophy size={18} className="text-amber-400" />
              Standings Leaderboard
            </h2>
            <span className="text-[11px] font-semibold text-slate-400">Campus Rankings</span>
          </div>

          {leaderboard.length > 0 ? (
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {leaderboard.map((row) => (
                <div
                  key={row.id}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-xs ${
                    row.isCurrentUser
                      ? 'bg-orange-500/15 border-orange-400/35 text-white'
                      : 'bg-[#0a0f1d] border-white/10 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Medal
                      size={15}
                      className={
                        row.rank === 1
                          ? 'text-amber-400 shrink-0'
                          : row.rank === 2
                            ? 'text-slate-300 shrink-0'
                            : row.rank === 3
                              ? 'text-orange-400 shrink-0'
                              : 'text-indigo-400 shrink-0'
                      }
                    />
                    <span className="font-bold truncate">
                      {row.name} ({row.sport})
                    </span>
                    {row.isCurrentUser && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/25 text-orange-200 font-bold">
                        You
                      </span>
                    )}
                  </div>
                  <span className="font-extrabold text-amber-300 shrink-0 tabular-nums">
                    {row.streak} Days
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-3">
              Complete a daily workout to start climbing the athlete standings!
            </p>
          )}
        </section>
      </div>

      {/* Featured Sports Reference Photos Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            Sports Training Gallery — Cricket, Badminton, Tennis &amp; More
          </h2>
          <Link to="/sports" className="text-xs font-bold text-rose-400 hover:text-rose-300">
            View All 7 Sports →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {SUPPORTED_BACKEND_SPORTS.map((sport) => {
            const media = getSportMedia(sport.id);
            return (
              <Link
                key={sport.id}
                to={`/sports/${sport.id}`}
                className="group relative h-28 rounded-2xl overflow-hidden border border-white/10 hover:border-orange-400/50 transition shadow-lg"
              >
                <img
                  src={media.image}
                  alt={sport.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute bottom-2 left-2.5 right-2.5">
                  <p className="text-xs font-extrabold text-white truncate">{sport.name}</p>
                  <p className="text-[10px] text-orange-300 font-semibold truncate">{sport.category}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Real Backend Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Training Streak"
          value={loading ? '—' : `${metrics?.streak ?? 0} Days`}
          detail={metrics?.workoutDoneToday ? 'Today completed' : 'Log or mark today complete'}
          icon={Flame}
          tone="amber"
        />
        <MetricCard
          label="Workout Sessions"
          value={loading ? '—' : (metrics?.totalWorkoutSessions ?? sessions.length)}
          detail={`${todaysSessions.length} scheduled for today`}
          icon={Trophy}
          tone="emerald"
        />
        <MetricCard
          label="Total Training Time"
          value={`${totalTrainingMinutes} min`}
          detail="Across recorded sessions"
          icon={Clock}
          tone="indigo"
        />
        <MetricCard
          label="Logged Calories & Dist"
          value={loading ? '—' : `${metrics?.totalCalories ?? 0} kcal`}
          detail={`${Number(metrics?.totalDistance ?? 0).toFixed(2)} km · ${Number(metrics?.totalSteps ?? 0).toLocaleString()} steps`}
          icon={Activity}
          tone="sky"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Today's Schedule */}
          <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 lg:p-6 space-y-4 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Today’s Training Schedule ({today})
                </h2>
                <p className="text-xs text-slate-400">
                  Exercises, workouts, and drills added for today.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!metrics?.workoutDoneToday && (
                  <button
                    type="button"
                    disabled={completingToday}
                    onClick={handleMarkTodayComplete}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-bold transition"
                  >
                    <CheckCircle2 size={14} />
                    {completingToday ? 'Marking…' : 'Mark Today Complete'}
                  </button>
                )}
                <Link
                  to="/exercises"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:brightness-110 text-white text-xs font-bold transition"
                >
                  + Add Activity
                </Link>
              </div>
            </div>

            {completeMsg && (
              <p role="status" className="text-xs font-semibold text-emerald-200 bg-emerald-500/15 border border-emerald-400/30 rounded-xl p-2.5">
                {completeMsg}
              </p>
            )}

            {todaysSessions.length > 0 ? (
              <div className="space-y-2.5">
                {todaysSessions.map((session, idx) => (
                  <div
                    key={session.id || session.clientSessionId || idx}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0a0f1d] border border-white/10"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 grid place-items-center shrink-0">
                        <CheckCircle2 size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{session.name}</p>
                        <p className="text-xs text-slate-400">
                          {session.trainingCategory || session.category || 'Exercise'}
                          {session.sportName ? ` · ${session.sportName}` : ''}
                          {session.sets ? ` · ${session.sets} sets` : ''}
                          {session.reps ? ` × ${session.reps} reps` : ''}
                          {session.pendingSync ? ' · Pending Sync' : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-cyan-300 shrink-0">
                      {formatDurationSeconds(session.durationSecs)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#0a0f1d] border border-white/10 rounded-2xl p-6 text-center space-y-2">
                <Dumbbell size={26} className="mx-auto text-orange-400" />
                <p className="text-sm font-bold text-white">No activities scheduled for today yet</p>
                <p className="text-xs text-slate-400">
                  Open Sports Hub, Yoga Room, Gym Studio, or Home Circuits to inspect 3D postures and add items to today’s plan.
                </p>
              </div>
            )}

            {upcomingSessions.length > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Upcoming Scheduled Sessions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {upcomingSessions.map((item, idx) => (
                    <div key={item.id || idx} className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-400/25 text-xs">
                      <p className="font-bold text-white truncate">{item.name}</p>
                      <p className="text-indigo-300 mt-0.5">
                        Scheduled: {item.date} · {item.sets} sets × {item.reps} reps
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <ActivityOverviewChart dailyActivity={weeklyActivity} />

          {/* Recent Training History */}
          <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 lg:p-6 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Recent Training History</h2>
              <Link to="/activity" className="text-xs font-bold text-cyan-400 hover:underline">
                Open Calendar →
              </Link>
            </div>
            {recentSessions.length ? (
              <div className="divide-y divide-white/10">
                {recentSessions.map((s, idx) => (
                  <div key={s.id || idx} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{s.name}</p>
                      <p className="text-slate-400">
                        {s.date} · {s.trainingCategory || s.category}
                      </p>
                    </div>
                    <span className="font-bold text-emerald-300 shrink-0">
                      {formatDurationSeconds(s.durationSecs)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Your completed and logged sessions will appear here.</p>
            )}
          </section>
        </div>

        {/* Right Sidebar Cards */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Body Metrics Card */}
          <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <HeartPulse size={14} /> Body Metrics
              </span>
              <Link to="/profile" className="text-xs font-bold text-cyan-400 hover:underline">
                Edit
              </Link>
            </div>
            {bodyData?.metrics?.bmi ? (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[#0a0f1d] border border-white/10">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">BMI</p>
                  <p className="text-xl font-black text-white">{bodyData.metrics.bmi}</p>
                  <p className="text-[11px] text-emerald-400 font-semibold">{bodyData.metrics.bmiCategory}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#0a0f1d] border border-white/10">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Daily Calories</p>
                  <p className="text-xl font-black text-orange-300">
                    {bodyData.metrics.dailyCalories ?? '—'}
                  </p>
                  <p className="text-[11px] text-slate-400">kcal estimate</p>
                </div>
              </div>
            ) : (
              <div className="bg-[#0a0f1d] border border-white/10 rounded-xl p-3.5 text-xs text-slate-300 space-y-2">
                <p>Save your age, height, and weight to compute BMI, BMR, and daily calories.</p>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1 font-bold text-emerald-400 hover:underline"
                >
                  Add body details <ArrowRight size={13} />
                </Link>
              </div>
            )}
          </section>

          {/* Simple Workout Streak Snapshot */}
          <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Zap size={14} /> Daily Drill Streak
              </span>
              <Link to="/simple-workout" className="text-xs font-bold text-cyan-400 hover:underline">
                Train Now
              </Link>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-white">
                {simpleStreak?.current ?? 0}
              </span>
              <span className="text-xs text-slate-400">
                day streak (Best: {simpleStreak?.best ?? 0})
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {simpleStreak?.completedToday
                ? 'Daily drill completed today!'
                : 'Complete a CORE, LEGS, UPPER, or MOBILITY drill to extend your streak.'}
            </p>
          </section>

          {/* Active Plan Card */}
          <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 space-y-2.5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Active Training Plan
              </span>
              <Link to="/plans" className="text-xs font-bold text-cyan-400 hover:underline">
                Manage
              </Link>
            </div>
            {activePlan ? (
              <>
                <h3 className="text-sm font-bold text-white">{activePlan.title}</h3>
                <p className="text-xs text-slate-400">
                  {activePlan.sport} · {activePlan.duration} · {activePlan.level}
                </p>
                <p className="text-xs text-slate-300">{activePlan.focus}</p>
              </>
            ) : (
              <p className="text-xs text-slate-400">
                No active training plan yet. Visit Training Plans to activate or create one.
              </p>
            )}
          </section>

          {/* Quick Chatbot Link */}
          <section className="bg-gradient-to-br from-indigo-500/20 via-violet-500/15 to-cyan-500/10 border border-indigo-400/30 rounded-2xl p-5 space-y-2 shadow-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
              <Sparkles size={14} /> Need Guidance?
            </span>
            <p className="text-xs text-slate-200 leading-relaxed">
              Ask the KINETIQ Guide Chatbot about your BMI, workouts, sports drills, or nutrition.
            </p>
            <Link
              to="/ai-assistant"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:underline"
            >
              Open Guide Chatbot <ArrowRight size={13} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default Dashboard;
