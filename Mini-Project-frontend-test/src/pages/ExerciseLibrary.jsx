import React, { useEffect, useMemo, useState } from 'react';
import {
  SUPPORTED_BACKEND_SPORTS,
  parseGymWorkouts,
  parseYogaAsanas,
  workoutsService,
} from '../services/workoutsService';
import { simpleWorkoutService } from '../services/simpleWorkoutService';
import { ActivityIllustration, PostureVisualizer2D } from '../components/common/PostureVisualizer2D';
import { AddToDailyModal } from '../components/common/AddToDailyModal';
import { Modal } from '../components/common/Modal';
import { getApiErrorMessage } from '../config/apiConfig';
import { BookOpen, CalendarPlus, Eye, Search } from 'lucide-react';

export const ExerciseLibrary = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [sectionFilter, setSectionFilter] = useState('All'); // 'All' | 'Exercises & Drills' | 'Workouts' | 'Sports Drills' | 'Yoga'
  const [search, setSearch] = useState('');

  const [postureItem, setPostureItem] = useState(null);
  const [dailyItem, setDailyItem] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.allSettled([
      simpleWorkoutService.getLibrary(),
      workoutsService.getGymWorkouts(),
      workoutsService.getYogaLibrary(),
      ...SUPPORTED_BACKEND_SPORTS.map((s) => workoutsService.getSportCatalog(s.id)),
    ])
      .then(([simpleRes, gymRes, yogaRes, ...sportRes]) => {
        if (!active) return;
        const catalog = [];

        if (simpleRes.status === 'fulfilled') {
          for (const ex of simpleRes.value.exercises || []) {
            catalog.push({
              id: `simple-${ex.id}`,
              section: 'Exercises & Drills',
              name: ex.name,
              category: `${ex.focus} Daily Drill`,
              trainingCategory: 'Home Workouts',
              equipment: 'Bodyweight / Backpack',
              instructions: ex.description,
              prescriptionText: `${ex.target_sets} sets × ${ex.target_reps}`,
              defaultSets: ex.target_sets || 3,
              defaultReps: parseInt(String(ex.target_reps || '10'), 10) || 10,
              type: 'drill',
            });
          }
        }

        if (gymRes.status === 'fulfilled') {
          for (const w of parseGymWorkouts(gymRes.value)) {
            catalog.push({
              ...w,
              section: 'Workouts',
              prescriptionText: `${w.day} · ${w.level}`,
            });
          }
        }

        if (yogaRes.status === 'fulfilled') {
          for (const y of parseYogaAsanas(yogaRes.value)) {
            catalog.push({
              ...y,
              section: 'Yoga',
              instructions: y.description,
              prescriptionText: `${y.level} Asana`,
            });
          }
        }

        SUPPORTED_BACKEND_SPORTS.forEach((sport, idx) => {
          const res = sportRes[idx];
          if (res?.status !== 'fulfilled') return;
          for (const role of res.value.roles || []) {
            for (const ex of role.typesOfExercises || []) {
              catalog.push({
                id: `sport-${sport.id}-${role.id}-${ex.refId || ex.name}`,
                section: 'Sports Drills',
                name: ex.name,
                category: ex.category || sport.name,
                trainingCategory: 'Sports',
                sportName: sport.name,
                roleName: role.name,
                equipment: ex.equipment,
                primaryMuscle: ex.primaryMuscle,
                instructions: ex.instructions,
                prescriptionText: ex.prescription
                  ? `${ex.prescription.sets} sets × ${ex.prescription.repsOrDuration}`
                  : role.name,
                defaultSets: ex.prescription?.sets || 3,
                defaultReps: parseInt(String(ex.prescription?.repsOrDuration || '10'), 10) || 10,
                type: 'drill',
              });
            }
          }
        });

        setItems(catalog);
        if (!catalog.length) {
          setError('Could not retrieve catalog items.');
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Failed to load exercise library.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchSec = sectionFilter === 'All' || item.section === sectionFilter;
      const matchQ =
        !q ||
        [item.name, item.category, item.sportName, item.roleName, item.equipment, item.primaryMuscle, item.instructions]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      return matchSec && matchQ;
    });
  }, [items, sectionFilter, search]);

  const sections = ['All', 'Exercises & Drills', 'Workouts', 'Sports Drills', 'Yoga'];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
          <BookOpen size={14} /> Complete 3D Activity Catalog
        </span>
        <h1 className="text-2xl lg:text-3xl font-black text-white mt-0.5">
          All Exercises, Workouts, Sports Drills &amp; Yoga
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Browse our full collection of exercises, inspect interactive 3D posture models, and add any selection directly to your daily plan.
        </p>
      </div>

      {error && (
        <div role="alert" className="bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl p-3 text-xs font-medium">
          {error}
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        <div className="relative w-full md:w-96">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any exercise, workout, sport drill, muscle…"
            className="w-full pl-10 pr-4 py-2.5 bg-[#111829] border border-white/15 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {sections.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectionFilter(sec)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap transition ${
                sectionFilter === sec
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-500 border-transparent text-white'
                  : 'bg-[#111829] border-white/10 text-slate-300 hover:bg-white/5'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-400">
        {loading
          ? 'Loading exercise catalogs…'
          : `Showing ${Math.min(filtered.length, 60)} of ${filtered.length} matching activities (${items.length} total loaded)`}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.slice(0, 60).map((item) => (
          <article
            key={item.id}
            className="kinetiq-card rounded-2xl p-4 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
          >
            <div className="space-y-3">
              <ActivityIllustration activity={item} stageIndex={1} />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                  {item.section}
                </span>
                <span className="text-[11px] font-semibold text-slate-400 truncate max-w-[140px]">
                  {item.sportName || item.category}
                </span>
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">{item.name}</h2>
                {item.prescriptionText && (
                  <p className="text-xs font-semibold text-amber-300 mt-0.5">{item.prescriptionText}</p>
                )}
                <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {item.instructions}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setPostureItem(item)}
                className="py-2 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Eye size={14} /> 3D Pose
              </button>
              <button
                type="button"
                onClick={() => setDailyItem(item)}
                className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <CalendarPlus size={14} /> Add Daily
              </button>
            </div>
          </article>
        ))}
      </div>

      {filtered.length > 60 && (
        <p className="text-center text-xs text-slate-400">
          Showing first 60 matches — refine your search or category tab above to view specific items.
        </p>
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

export default ExerciseLibrary;
