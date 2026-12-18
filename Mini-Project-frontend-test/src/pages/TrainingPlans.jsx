import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { WorkoutContext } from '../context/WorkoutContext';
import { SUPPORTED_BACKEND_SPORTS, workoutsService } from '../services/workoutsService';
import { AddToDailyModal } from '../components/common/AddToDailyModal';
import { PostureVisualizer2D } from '../components/common/PostureVisualizer2D';
import { Modal } from '../components/common/Modal';
import { getApiErrorMessage } from '../config/apiConfig';
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  Eye,
  Layers,
  PieChart,
  Plus,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';

const PRESET_STARTER_PLANS = [
  {
    planKey: 'preset-general-foundation',
    title: '4-Week Balanced Fitness Foundation',
    sport: 'General Fitness',
    duration: '4 Weeks',
    sessionsPerWeek: '4 Days / Week',
    level: 'Beginner',
    focus: 'Full-Body Conditioning & Core Stability',
    drills: [
      'Dead Bug — 3 sets x 8/side',
      'Hardstyle Plank — 3 sets x 30s',
      'Goblet Squat (Pack) — 3 sets x 15 reps',
      'Push-Up (Incline to Decline) — 3 sets x 10 reps',
      'Doorframe Row — 3 sets x 12 reps',
      'Deep Squat Hold — 1 set x 60s',
    ],
  },
  {
    planKey: 'preset-strength-hypertrophy',
    title: 'Upper / Lower Progressive Strength',
    sport: 'Gym Workouts',
    duration: '6 Weeks',
    sessionsPerWeek: '4 Days / Week',
    level: 'Intermediate',
    focus: 'Strength Progression & Lean Muscle',
    drills: [
      'Barbell Squat — 4 sets x 6-8 reps',
      'Bench Press — 4 sets x 6-8 reps',
      'Romanian Deadlift — 3 sets x 8-10 reps',
      'Pull-Ups / Lat Pulldown — 3 sets x 8-12 reps',
      'Overhead Press — 3 sets x 8 reps',
      'Plank Shoulder Taps — 3 sets x 16 reps',
    ],
  },
  {
    planKey: 'preset-mobility-recovery',
    title: 'Daily Mobility & Yoga Flow',
    sport: 'Yoga',
    duration: '4 Weeks',
    sessionsPerWeek: '5 Days / Week',
    level: 'All Levels',
    focus: 'Joint Mobility, Posture & Breath Control',
    drills: [
      "Child's Pose + Side Reach — 60s hold",
      'Cat-Cow + Thread Needle — 60s flow',
      '90/90 Hip Switches — 60s alternating',
      'Adho Mukha Svanasana (Downward Dog) — 5 breaths',
      'Bhujangasana (Cobra Pose) — 5 breaths',
      'Box Breathing 4-4-4-4 — 2 min recovery',
    ],
  },
];

export const TrainingPlans = () => {
  const {
    plans,
    activePlan,
    sessions,
    loading,
    sessionsError,
    saveAndActivatePlan,
    activatePlan,
  } = useContext(WorkoutContext);

  const [busyKey, setBusyKey] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Import from backend sport catalog
  const [importSportId, setImportSportId] = useState('cricket');
  const [sportRoles, setSportRoles] = useState([]);
  const [importRoleId, setImportRoleId] = useState('');
  const [loadingSport, setLoadingSport] = useState(false);

  // Custom plan form
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customForm, setCustomForm] = useState({
    title: '',
    sport: 'General Fitness',
    duration: '4 Weeks',
    sessionsPerWeek: '4 Days / Week',
    level: 'Intermediate',
    focus: '',
    drillsText: '',
  });

  // Modals
  const [postureDrill, setPostureDrill] = useState(null);
  const [dailyDrill, setDailyDrill] = useState(null);

  useEffect(() => {
    let active = true;
    setLoadingSport(true);
    workoutsService
      .getSportCatalog(importSportId)
      .then((res) => {
        if (!active) return;
        const roles = res.roles || [];
        setSportRoles(roles);
        setImportRoleId(roles[0]?.id || '');
      })
      .catch(() => {
        if (active) {
          setSportRoles([]);
          setImportRoleId('');
        }
      })
      .finally(() => {
        if (active) setLoadingSport(false);
      });
    return () => { active = false; };
  }, [importSportId]);

  const selectedSportMeta = useMemo(
    () => SUPPORTED_BACKEND_SPORTS.find((s) => s.id === importSportId),
    [importSportId]
  );

  const selectedRoleObj = useMemo(
    () => sportRoles.find((r) => r.id === importRoleId) || sportRoles[0] || null,
    [sportRoles, importRoleId]
  );

  const handleActivateSaved = async (planKey) => {
    setBusyKey(planKey);
    setActionError('');
    setActionSuccess('');
    try {
      await activatePlan(planKey);
      setActionSuccess('Active training plan updated.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not activate this training plan.'));
    } finally {
      setBusyKey('');
    }
  };

  const handleSavePreset = async (preset, activate = true) => {
    setBusyKey(preset.planKey);
    setActionError('');
    setActionSuccess('');
    try {
      await saveAndActivatePlan(preset, activate);
      setActionSuccess(`"${preset.title}" saved${activate ? ' and activated' : ''} on your account.`);
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not save starter training plan.'));
    } finally {
      setBusyKey('');
    }
  };

  const handleImportSportRolePlan = async () => {
    if (!selectedRoleObj || !selectedSportMeta) return;
    const planKey = `sport-${selectedSportMeta.id}-${selectedRoleObj.id}`.slice(0, 120);
    setBusyKey(planKey);
    setActionError('');
    setActionSuccess('');

    const rawExercises = Array.isArray(selectedRoleObj.typesOfExercises)
      ? selectedRoleObj.typesOfExercises
      : [];
    const drills = rawExercises.slice(0, 20).map((ex) => {
      const name = String(ex.name || 'Drill').trim();
      const repStr = ex.reps || ex.sets ? ` — ${ex.sets || ''} ${ex.reps || ''}`.trim() : '';
      return `${name}${repStr}`.slice(0, 120);
    });

    const planPayload = {
      planKey,
      title: `${selectedSportMeta.name}: ${selectedRoleObj.name}`.slice(0, 180),
      sport: selectedSportMeta.name.slice(0, 180),
      duration: '7-Day Microcycle',
      sessionsPerWeek: `${Math.min(7, (selectedRoleObj.weeklyTimetable || []).length || 5)} Days / Week`,
      level: 'Role-Specific',
      focus: (selectedRoleObj.subtitle || selectedRoleObj.description || 'Sport Conditioning').slice(0, 180),
      drills,
    };

    try {
      await saveAndActivatePlan(planPayload, true);
      setActionSuccess(`Imported and activated "${planPayload.title}".`);
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not import sport training plan.'));
    } finally {
      setBusyKey('');
    }
  };

  const handleCreateCustomPlan = async (e) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');

    const title = customForm.title.trim();
    const sport = customForm.sport.trim();
    const duration = customForm.duration.trim();
    const sessionsPerWeek = customForm.sessionsPerWeek.trim();
    const level = customForm.level.trim();
    const focus = customForm.focus.trim();

    if (!title || !sport || !duration || !sessionsPerWeek || !level || !focus) {
      setActionError('Please complete all required fields for your custom training plan.');
      return;
    }
    if ([title, sport, duration, sessionsPerWeek, level, focus].some((v) => v.length > 180)) {
      setActionError('Plan text fields must each be 180 characters or fewer.');
      return;
    }

    const drills = customForm.drillsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (drills.length > 30) {
      setActionError('Custom plans support up to 30 drills.');
      return;
    }
    if (drills.some((d) => d.length > 120)) {
      setActionError('Each drill line must be 120 characters or fewer.');
      return;
    }

    const planKey = `custom-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString(36)}`.slice(0, 120);
    setBusyKey(planKey);
    try {
      await saveAndActivatePlan(
        {
          planKey,
          title,
          sport,
          duration,
          sessionsPerWeek,
          level,
          focus,
          drills,
        },
        true
      );
      setActionSuccess(`Created and activated "${title}".`);
      setCustomForm({
        title: '',
        sport: 'General Fitness',
        duration: '4 Weeks',
        sessionsPerWeek: '4 Days / Week',
        level: 'Intermediate',
        focus: '',
        drillsText: '',
      });
      setShowCustomForm(false);
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not save your custom plan.'));
    } finally {
      setBusyKey('');
    }
  };

  const toDrillActivity = (rawDrill, plan) => {
    const cleanName = String(rawDrill || 'Training Drill').split('—')[0].split(':')[0].trim();
    return {
      name: cleanName,
      category: plan?.sport || 'General Fitness',
      trainingCategory: ['Cricket', 'Badminton', 'Tennis', 'Cycling', 'Swimming', 'Long Jump', 'Shot Put'].includes(plan?.sport)
        ? 'Sports'
        : plan?.sport === 'Yoga'
          ? 'Yoga'
          : plan?.sport === 'Gym Workouts'
            ? 'Gym Workouts'
            : 'General Fitness',
      instructions: `Scheduled drill from active plan "${plan?.title || 'Training Plan'}": ${rawDrill}`,
      focus: plan?.focus || 'Conditioning',
      targetSets: 3,
      targetReps: 10,
    };
  };

  const recentSessionNames = useMemo(() => {
    const set = new Set();
    sessions.forEach((s) => {
      if (s?.name) set.add(String(s.name).trim().toLowerCase());
    });
    return set;
  }, [sessions]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
            <PieChart size={14} /> Structured Periodization
          </span>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white mt-1">
            Training Plans
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Activate starter templates, import a sports role program, or build your own structured plan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCustomForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white text-sm font-bold shadow-lg shadow-orange-500/20 transition shrink-0"
        >
          <Plus size={16} />
          {showCustomForm ? 'Close Custom Builder' : 'New Custom Plan'}
        </button>
      </div>

      {(actionError || sessionsError) && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm flex items-start gap-2.5">
          <AlertTriangle size={17} className="shrink-0 mt-0.5 text-rose-400" />
          <span>{actionError || sessionsError}</span>
        </div>
      )}

      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-sm flex items-start gap-2.5">
          <CheckCircle2 size={17} className="shrink-0 mt-0.5 text-emerald-400" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Active Plan Showcase */}
      <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">
              Currently Active Plan
            </span>
            <h2 className="text-xl font-extrabold text-white mt-0.5">
              {activePlan ? activePlan.title : 'No active training plan yet'}
            </h2>
            {activePlan && (
              <p className="text-xs text-slate-400 mt-1">
                {activePlan.sport} · {activePlan.level} · {activePlan.duration} · {activePlan.sessionsPerWeek}
              </p>
            )}
          </div>
          {activePlan ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold self-start sm:self-center">
              <CheckCircle2 size={14} /> Active on Account
            </span>
          ) : (
            <span className="text-xs text-slate-400 font-semibold">
              Activate any starter, sport role, or custom plan below
            </span>
          )}
        </div>

        {activePlan && (
          <div className="space-y-4">
            <div className="bg-[#0a0f1d] border border-white/10 rounded-xl p-3.5 text-xs text-slate-300">
              <span className="font-bold text-white">Primary Focus: </span>
              {activePlan.focus}
            </div>

            {Array.isArray(activePlan.drills) && activePlan.drills.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activePlan.drills.map((drill, idx) => {
                  const item = toDrillActivity(drill, activePlan);
                  const hasLogged = recentSessionNames.has(item.name.toLowerCase());
                  return (
                    <div
                      key={`${drill}-${idx}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-white/10 bg-[#0a0f1d] hover:border-cyan-400/40 transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-white truncate">
                            {idx + 1}. {drill}
                          </span>
                          {hasLogged && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 shrink-0">
                              Logged
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPostureDrill(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 text-[11px] font-bold flex items-center gap-1"
                        >
                          <Eye size={12} /> 3D Pose
                        </button>
                        <button
                          type="button"
                          onClick={() => setDailyDrill(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[11px] font-bold flex items-center gap-1"
                        >
                          <CalendarPlus size={12} /> Add Daily
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                No individual drill items are attached to this plan.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Custom Plan Form */}
      {showCustomForm && (
        <form
          onSubmit={handleCreateCustomPlan}
          className="bg-[#111829]/95 border border-orange-400/30 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Sparkles size={16} className="text-orange-400" />
              Create Custom Training Plan
            </h2>
            <span className="text-xs text-slate-400">Saved directly to your profile</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Plan Title *</label>
              <input
                type="text"
                maxLength={180}
                value={customForm.title}
                onChange={(e) => setCustomForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g., 6-Week Agility & Sprint Block"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] focus:border-orange-400 outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Sport / Category *</label>
              <input
                type="text"
                maxLength={180}
                value={customForm.sport}
                onChange={(e) => setCustomForm((f) => ({ ...f, sport: e.target.value }))}
                placeholder="e.g., Cricket, Gym Workouts, Yoga"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] focus:border-orange-400 outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Level *</label>
              <select
                value={customForm.level}
                onChange={(e) => setCustomForm((f) => ({ ...f, level: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] focus:border-orange-400 outline-none text-sm text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="All Levels">All Levels</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Duration *</label>
              <input
                type="text"
                maxLength={180}
                value={customForm.duration}
                onChange={(e) => setCustomForm((f) => ({ ...f, duration: e.target.value }))}
                placeholder="e.g., 4 Weeks"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] focus:border-orange-400 outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Frequency *</label>
              <input
                type="text"
                maxLength={180}
                value={customForm.sessionsPerWeek}
                onChange={(e) => setCustomForm((f) => ({ ...f, sessionsPerWeek: e.target.value }))}
                placeholder="e.g., 4 Days / Week"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] focus:border-orange-400 outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Primary Focus *</label>
              <input
                type="text"
                maxLength={180}
                value={customForm.focus}
                onChange={(e) => setCustomForm((f) => ({ ...f, focus: e.target.value }))}
                placeholder="e.g., Explosive footwork & stamina"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] focus:border-orange-400 outline-none text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Drills (one per line, max 30 drills, 120 chars each)
            </label>
            <textarea
              rows={4}
              value={customForm.drillsText}
              onChange={(e) => setCustomForm((f) => ({ ...f, drillsText: e.target.value }))}
              placeholder={'Dead Bug — 3 x 8/side\nPush-Up — 3 x 12\nGoblet Squat — 3 x 15'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] focus:border-orange-400 outline-none text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="px-4 py-2 rounded-xl border border-white/15 text-xs font-bold text-slate-300 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={Boolean(busyKey)}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold"
            >
              {busyKey ? 'Saving...' : 'Save & Activate Plan'}
            </button>
          </div>
        </form>
      )}

      {/* Import Sport Program */}
      <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Trophy size={16} className="text-indigo-400" />
              Import Sport Role Program
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Pull sport-specific drills directly into your active Training Plan.
            </p>
          </div>
          <Link
            to={`/sports/${importSportId}`}
            className="text-xs font-bold text-cyan-400 hover:text-cyan-300 shrink-0"
          >
            Open {selectedSportMeta?.name} Details →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Sport</label>
            <select
              value={importSportId}
              onChange={(e) => setImportSportId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] text-sm text-white outline-none focus:border-indigo-400"
            >
              {SUPPORTED_BACKEND_SPORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Role / Discipline</label>
            <select
              value={importRoleId}
              disabled={loadingSport || sportRoles.length === 0}
              onChange={(e) => setImportRoleId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#0a0f1d] text-sm text-white outline-none focus:border-indigo-400 disabled:opacity-60"
            >
              {sportRoles.length === 0 ? (
                <option value="">{loadingSport ? 'Loading roles...' : 'No roles found'}</option>
              ) : (
                sportRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <button
            type="button"
            disabled={!selectedRoleObj || Boolean(busyKey)}
            onClick={handleImportSportRolePlan}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:brightness-110 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2"
          >
            <Zap size={16} />
            Save &amp; Activate Role Plan
          </button>
        </div>

        {selectedRoleObj && (
          <div className="text-xs text-slate-300 bg-[#0a0f1d] border border-white/10 rounded-xl p-3">
            <span className="font-bold text-white">{selectedRoleObj.name}: </span>
            {selectedRoleObj.subtitle || selectedRoleObj.description}{' '}
            ({Array.isArray(selectedRoleObj.typesOfExercises) ? selectedRoleObj.typesOfExercises.length : 0} exercises ready to import)
          </div>
        )}
      </div>

      {/* Saved User Plans */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Layers size={18} className="text-emerald-400" />
            Your Saved Plans ({plans.length})
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 rounded-2xl bg-[#111829] border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <div className="bg-[#111829] border border-dashed border-white/15 rounded-2xl p-8 text-center">
            <p className="text-sm font-bold text-white">No training plans saved on your account yet</p>
            <p className="text-xs text-slate-400 mt-1">
              Choose a starter template below, import a sport role above, or create a custom plan.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((p) => (
              <div
                key={p.planKey}
                className={`bg-[#111829]/95 rounded-2xl p-5 border flex flex-col justify-between gap-4 shadow-xl ${
                  p.isActive ? 'border-emerald-400/50 ring-2 ring-emerald-500/20' : 'border-white/10'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10">
                      {p.sport} · {p.level}
                    </span>
                    {p.isActive && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-extrabold text-white">{p.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{p.focus}</p>
                  <p className="text-[11px] text-slate-500 mt-2">
                    {p.duration} · {p.sessionsPerWeek} · {(p.drills || []).length} drills
                  </p>
                </div>

                {!p.isActive && (
                  <button
                    type="button"
                    disabled={busyKey === p.planKey}
                    onClick={() => handleActivateSaved(p.planKey)}
                    className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-60 text-white text-xs font-bold"
                  >
                    {busyKey === p.planKey ? 'Activating...' : 'Set as Active Plan'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Starter Templates */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-white">Quick-Start Templates</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PRESET_STARTER_PLANS.map((preset) => (
            <div
              key={preset.planKey}
              className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">
                    {preset.sport} · {preset.level}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">{preset.duration}</span>
                </div>
                <h3 className="text-base font-extrabold text-white">{preset.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{preset.focus}</p>
                <ul className="mt-3 space-y-1 text-xs text-slate-300">
                  {preset.drills.slice(0, 4).map((d) => (
                    <li key={d} className="truncate">• {d}</li>
                  ))}
                  {preset.drills.length > 4 && (
                    <li className="text-slate-500 font-semibold">+{preset.drills.length - 4} more drills</li>
                  )}
                </ul>
              </div>

              <button
                type="button"
                disabled={busyKey === preset.planKey}
                onClick={() => handleSavePreset(preset, true)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold"
              >
                {busyKey === preset.planKey ? 'Saving...' : 'Save & Activate Template'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <AddToDailyModal
        isOpen={Boolean(dailyDrill)}
        onClose={() => setDailyDrill(null)}
        activity={dailyDrill}
      />
    </div>
  );
};

export default TrainingPlans;
