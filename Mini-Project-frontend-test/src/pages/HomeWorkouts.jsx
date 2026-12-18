import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SIMPLE_WORKOUT_FOCUSES, simpleWorkoutService } from '../services/simpleWorkoutService';
import { ActivityIllustration, PostureVisualizer2D } from '../components/common/PostureVisualizer2D';
import { AddToDailyModal } from '../components/common/AddToDailyModal';
import { Modal } from '../components/common/Modal';
import { DISCIPLINE_MEDIA } from '../utils/mediaCatalog';
import { getApiErrorMessage } from '../config/apiConfig';
import {
  AlertTriangle,
  ArrowRight,
  CalendarPlus,
  Eye,
  Home,
  Search,
  VolumeX,
} from 'lucide-react';

export const HomeWorkouts = () => {
  const [drills, setDrills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [focus, setFocus] = useState('ALL');
  const [silentOnly, setSilentOnly] = useState(false);
  const [search, setSearch] = useState('');

  const [postureItem, setPostureItem] = useState(null);
  const [dailyItem, setDailyItem] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    simpleWorkoutService
      .getLibrary()
      .then((res) => {
        if (active) setDrills(Array.isArray(res?.exercises) ? res.exercises : []);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Could not load home workout movements.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drills.filter((ex) => {
      const matchFocus = focus === 'ALL' || ex.focus === focus;
      const matchSilent = !silentOnly || Boolean(ex.is_silent_safe);
      const matchQuery = !q || `${ex.name} ${ex.description} ${ex.focus}`.toLowerCase().includes(q);
      return matchFocus && matchSilent && matchQuery;
    });
  }, [drills, focus, silentOnly, search]);

  const toActivity = (ex) => ({
    name: ex.name,
    category: 'Home Workouts',
    trainingCategory: 'Home Workouts',
    focus: ex.focus,
    instructions: ex.description,
    targetSets: ex.target_sets || 3,
    targetReps: Number.parseInt(ex.target_reps, 10) || 10,
    defaultSets: ex.target_sets || 3,
    defaultReps: Number.parseInt(ex.target_reps, 10) || 10,
    defaultMinutes: 15,
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner with Home Circuit Reference Photo */}
      <div className="bg-[#111829]/95 border border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch shadow-2xl">
        <div className="md:col-span-5 relative min-h-[190px]">
          <img
            src={DISCIPLINE_MEDIA.home.image}
            alt={DISCIPLINE_MEDIA.home.alt}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#111829]/30 to-[#111829] hidden md:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111829] via-transparent to-transparent md:hidden" />
        </div>
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-center gap-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
            <Home size={14} /> Daily Home Circuits
          </span>
          <h1 className="text-2xl lg:text-3xl font-black text-white">
            Home Workouts &amp; Core Circuits
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            No-equipment bodyweight circuits for CORE, LEGS, UPPER &amp; MOBILITY with 3D posture guidance and quiet-floor filtering.
          </p>
          <Link
            to="/simple-workout"
            className="self-start inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:brightness-110 text-white text-xs font-bold shadow-lg shadow-indigo-500/20"
          >
            Open Full Daily Drill Session Runner <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm flex items-start gap-2.5">
          <AlertTriangle size={17} className="shrink-0 mt-0.5 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-4 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFocus('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              focus === 'ALL'
                ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white'
                : 'bg-[#0b1120] border border-white/10 text-slate-300 hover:bg-white/5'
            }`}
          >
            All Focuses
          </button>
          {SIMPLE_WORKOUT_FOCUSES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFocus(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                focus === f.id
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white'
                  : 'bg-[#0b1120] border border-white/10 text-slate-300 hover:bg-white/5'
              }`}
            >
              {f.id}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer px-3 py-2 rounded-xl bg-[#0b1120] border border-white/10">
            <input
              type="checkbox"
              checked={silentOnly}
              onChange={(e) => setSilentOnly(e.target.checked)}
              className="rounded border-white/20 text-indigo-500"
            />
            <VolumeX size={14} className="text-slate-400" />
            Silent / No-Jump Only
          </label>

          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search home workouts..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-xl border border-white/15 bg-[#0b1120] focus:border-indigo-400 outline-none text-xs text-white placeholder:text-slate-500"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-[#111829] border border-white/10 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#111829] border border-white/10 rounded-2xl p-10 text-center text-sm text-slate-400">
          No home workout movements match the selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((ex) => {
            const item = toActivity(ex);
            return (
              <article
                key={ex.id}
                className="kinetiq-card rounded-2xl p-4 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
              >
                <div className="space-y-3">
                  <ActivityIllustration activity={item} stageIndex={1} />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">
                      {ex.focus} · {ex.target_sets} x {ex.target_reps}
                    </span>
                    {Boolean(ex.is_silent_safe) && (
                      <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                        <VolumeX size={12} /> Quiet-Floor
                      </span>
                    )}
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-white">{ex.name}</h2>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{ex.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setPostureItem(item)}
                    className="py-2 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <Eye size={14} /> 3D Pose
                  </button>
                  <button
                    type="button"
                    onClick={() => setDailyItem(item)}
                    className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <CalendarPlus size={14} /> Add Daily
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(postureItem)}
        onClose={() => setPostureItem(null)}
        title={postureItem?.name || 'Posture Guide'}
      >
        {postureItem && <PostureVisualizer2D activity={postureItem} />}
      </Modal>

      <AddToDailyModal
        isOpen={Boolean(dailyItem)}
        onClose={() => setDailyItem(null)}
        activity={dailyItem}
      />
    </div>
  );
};

export default HomeWorkouts;
