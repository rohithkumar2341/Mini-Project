import React, { useEffect, useMemo, useState } from 'react';
import { GYM_GOAL_LABELS, parseGymWorkouts, workoutsService } from '../services/workoutsService';
import { ActivityIllustration, PostureVisualizer2D } from '../components/common/PostureVisualizer2D';
import { AddToDailyModal } from '../components/common/AddToDailyModal';
import { Modal } from '../components/common/Modal';
import { DISCIPLINE_MEDIA } from '../utils/mediaCatalog';
import { getApiErrorMessage } from '../config/apiConfig';
import {
  AlertTriangle,
  CalendarPlus,
  Dumbbell,
  Eye,
  Flame,
  HeartPulse,
  Search,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';

const GYM_GOAL_CARDS = [
  {
    key: 'weightLoss',
    title: 'Fat Loss',
    subtitle: 'HIIT circuits, kettlebells & lean shred splits',
    icon: Flame,
    accent: 'from-orange-500 to-rose-500',
    badgeClass: 'text-orange-300 bg-orange-500/15 border-orange-400/30',
    activeClass: 'border-orange-400 bg-orange-500/15 shadow-lg shadow-orange-500/15',
  },
  {
    key: 'muscleBuilding',
    title: 'Muscle Building',
    subtitle: 'Hypertrophy push, pull & leg volume blocks',
    icon: Dumbbell,
    accent: 'from-emerald-500 to-teal-500',
    badgeClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
    activeClass: 'border-emerald-400 bg-emerald-500/15 shadow-lg shadow-emerald-500/15',
  },
  {
    key: 'weightGain',
    title: 'Weight Gain',
    subtitle: 'Compound mass builders & progressive overload',
    icon: TrendingUp,
    accent: 'from-indigo-500 to-cyan-500',
    badgeClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30',
    activeClass: 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/15',
  },
  {
    key: 'strengthTraining',
    title: 'Strength & Power',
    subtitle: 'Heavy barbell lifts & neural power output',
    icon: Zap,
    accent: 'from-violet-500 to-fuchsia-500',
    badgeClass: 'text-violet-300 bg-violet-500/15 border-violet-400/30',
    activeClass: 'border-violet-400 bg-violet-500/15 shadow-lg shadow-violet-500/15',
  },
  {
    key: 'generalFitness',
    title: 'General Fitness',
    subtitle: 'Functional stamina, core control & vitality',
    icon: HeartPulse,
    accent: 'from-amber-500 to-lime-500',
    badgeClass: 'text-lime-300 bg-lime-500/15 border-lime-400/30',
    activeClass: 'border-lime-400 bg-lime-500/15 shadow-lg shadow-lime-500/15',
  },
];

const LEVEL_STYLES = {
  All: {
    dot: 'bg-cyan-400',
    active: 'bg-gradient-to-r from-cyan-500 to-indigo-500 text-white border-cyan-300/60 shadow-lg shadow-cyan-500/20',
    idle: 'bg-[#0b1120] text-slate-300 border-white/15 hover:border-cyan-400/50',
  },
  Beginner: {
    dot: 'bg-emerald-400',
    active: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-emerald-300/60 shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-400/30',
    idle: 'bg-emerald-500/10 text-emerald-200 border-emerald-400/30 hover:bg-emerald-500/20 hover:border-emerald-400/60',
    badge: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200',
  },
  Intermediate: {
    dot: 'bg-amber-400',
    active: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-300/60 shadow-lg shadow-amber-500/25 ring-2 ring-amber-400/30',
    idle: 'bg-amber-500/10 text-amber-200 border-amber-400/30 hover:bg-amber-500/20 hover:border-amber-400/60',
    badge: 'bg-amber-500/20 border-amber-400/40 text-amber-200',
  },
  Advanced: {
    dot: 'bg-rose-400',
    active: 'bg-gradient-to-r from-rose-500 to-violet-600 text-white border-rose-300/60 shadow-lg shadow-rose-500/25 ring-2 ring-rose-400/30',
    idle: 'bg-rose-500/10 text-rose-200 border-rose-400/30 hover:bg-rose-500/20 hover:border-rose-400/60',
    badge: 'bg-rose-500/20 border-rose-400/40 text-rose-200',
  },
};

export const GymWorkouts = () => {
  const [gymRaw, setGymRaw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedGoal, setSelectedGoal] = useState('weightLoss');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedDay, setSelectedDay] = useState('All');
  const [search, setSearch] = useState('');

  const [postureItem, setPostureItem] = useState(null);
  const [dailyItem, setDailyItem] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    workoutsService
      .getGymWorkouts()
      .then((data) => {
        if (active) setGymRaw(data);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Could not load gym workouts.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const allWorkouts = useMemo(() => parseGymWorkouts(gymRaw), [gymRaw]);
  const goalCounts = useMemo(() => {
    const counts = {};
    allWorkouts.forEach((w) => {
      counts[w.goalKey] = (counts[w.goalKey] || 0) + 1;
    });
    return counts;
  }, [allWorkouts]);

  const days = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allWorkouts.filter((w) => {
      const matchGoal = selectedGoal === 'All' || w.goalKey === selectedGoal;
      const matchLevel = selectedLevel === 'All' || w.level === selectedLevel;
      const matchDay = selectedDay === 'All' || w.day === selectedDay;
      const matchQuery =
        !q || [w.name, w.focus, w.instructions, w.goalTitle].join(' ').toLowerCase().includes(q);
      return matchGoal && matchLevel && matchDay && matchQuery;
    });
  }, [allWorkouts, selectedGoal, selectedLevel, selectedDay, search]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner with Gym Reference Photo */}
      <div className="bg-[#111829]/95 border border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch shadow-2xl">
        <div className="md:col-span-5 relative min-h-[190px]">
          <img
            src={DISCIPLINE_MEDIA.gym.image}
            alt={DISCIPLINE_MEDIA.gym.alt}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#111829]/30 to-[#111829] hidden md:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111829] via-transparent to-transparent md:hidden" />
        </div>
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <Dumbbell size={14} /> Gym &amp; Strength Studio
          </span>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-1">
            Gym Programs by Goal Type
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
            Pick your primary goal — Fat Loss, Muscle Building, Weight Gain, Strength, or General Fitness — then explore weekly splits with 3D form previews.
          </p>
        </div>
      </div>

      {/* Prominent Goal Type Showcase First */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-orange-400" />
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Choose Your Gym Goal Type
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSelectedGoal('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              selectedGoal === 'All'
                ? 'bg-white text-slate-950 border-white'
                : 'bg-white/5 text-slate-300 border-white/15 hover:bg-white/10'
            }`}
          >
            View All ({allWorkouts.length})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {GYM_GOAL_CARDS.map((goal) => {
            const Icon = goal.icon;
            const isSelected = selectedGoal === goal.key;
            return (
              <button
                key={goal.key}
                type="button"
                onClick={() => setSelectedGoal(goal.key)}
                className={`text-left rounded-2xl p-4 border transition relative overflow-hidden ${
                  isSelected
                    ? goal.activeClass
                    : 'bg-[#111829]/95 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${goal.accent} flex items-center justify-center text-white shadow-md`}>
                    <Icon size={18} />
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${goal.badgeClass}`}>
                    {goalCounts[goal.key] || 0} drills
                  </span>
                </div>
                <p className="text-sm font-black text-white">{goal.title}</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">{goal.subtitle}</p>
              </button>
            );
          })}
        </div>
      </section>

      {gymRaw?.safetyRule && (
        <div className="bg-amber-500/15 border border-amber-400/30 text-amber-200 rounded-2xl p-4 text-xs flex items-start gap-2.5">
          <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-400" />
          <span>{gymRaw.safetyRule}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl p-3 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Refine Level, Day & Search */}
      <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="relative md:col-span-5">
            <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercise (e.g. Squat, Bench, HIIT, Burpee)…"
              className="w-full pl-9 pr-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div className="md:col-span-4 flex flex-wrap gap-2">
            {levels.map((lvl) => {
              const st = LEVEL_STYLES[lvl] || LEVEL_STYLES.All;
              const active = selectedLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                    active ? st.active : st.idle
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${active ? 'bg-white' : st.dot}`} />
                  {lvl === 'All' ? 'All Levels' : lvl}
                </button>
              );
            })}
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by day"
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="w-full px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white"
            >
              {days.map((d) => (
                <option key={d} value={d}>{d === 'All' ? 'All Days (Mon–Sun)' : d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-400">
        {loading
          ? 'Loading gym programs…'
          : `Showing ${filtered.length} workouts${
              selectedGoal !== 'All' ? ` in ${GYM_GOAL_LABELS[selectedGoal] || selectedGoal}` : ''
            }`}
      </p>

      {!loading && filtered.length === 0 ? (
        <div className="bg-[#111829] border border-white/10 rounded-2xl p-8 text-center">
          <p className="text-sm font-bold text-white">No workouts match these filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="kinetiq-card rounded-2xl p-4 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <ActivityIllustration activity={item} stageIndex={1} />
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1.5 ${LEVEL_STYLES[item.level]?.badge || 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${LEVEL_STYLES[item.level]?.dot || 'bg-emerald-400'}`} />
                    {item.day} · {item.level}
                  </span>
                  <span className="text-[11px] font-bold text-orange-300">
                    {GYM_GOAL_LABELS[item.goalKey] || item.goalTitle}
                  </span>
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">{item.name}</h2>
                  <p className="text-[11px] font-semibold text-cyan-300 mt-0.5">{item.focus}</p>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.instructions}</p>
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
                  className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <CalendarPlus size={14} /> Add Daily
                </button>
              </div>
            </article>
          ))}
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

export default GymWorkouts;
