import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { workoutsService } from '../services/workoutsService';
import { userDetailsService } from '../services/userDetailsService';
import { formatLocalDate, getApiErrorMessage } from '../config/apiConfig';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Flame,
  Minus,
  Plus,
  Scale,
  Utensils,
} from 'lucide-react';

export const Nutrition = () => {
  const [modules, setModules] = useState([]);
  const [bodyData, setBodyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayKey = `kinetiq_water_${formatLocalDate()}`;
  const [waterGlasses, setWaterGlasses] = useState(() => {
    const raw = localStorage.getItem(todayKey);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([workoutsService.getNutrition(), userDetailsService.getUserDetails()])
      .then(([nutRes, bodyRes]) => {
        if (!active) return;
        if (nutRes.status === 'fulfilled') {
          setModules(Array.isArray(nutRes.value) ? nutRes.value : []);
        } else {
          setError(getApiErrorMessage(nutRes.reason, 'Could not load nutrition topics right now.'));
        }
        if (bodyRes.status === 'fulfilled') {
          setBodyData(bodyRes.value);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const updateWater = (delta) => {
    setWaterGlasses((prev) => {
      const next = Math.max(0, Math.min(20, prev + delta));
      localStorage.setItem(todayKey, String(next));
      return next;
    });
  };

  const metrics = bodyData?.metrics || null;
  const weightKg = bodyData?.details?.weightKg || null;
  const waterGoalGlasses = weightKg ? Math.max(8, Math.round((weightKg * 35) / 250)) : 8;
  const caloriesTarget = metrics?.dailyCalories || null;
  const proteinGrams = weightKg ? Math.round(weightKg * 1.6) : null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-lime-400 flex items-center gap-1.5">
            <Utensils size={14} /> Fueling &amp; Recovery Education
          </span>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white mt-1">
            Nutrition &amp; Hydration
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Calorie and macro estimates derived from your saved body metrics and sports nutrition guides.
          </p>
        </div>

        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111829] border border-white/15 hover:bg-white/10 text-xs font-bold text-slate-200 shrink-0 self-start"
        >
          Update Age / Height / Weight <ArrowRight size={14} />
        </Link>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm flex items-start gap-2.5">
          <AlertTriangle size={17} className="shrink-0 mt-0.5 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Backend Body Metric Target Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Daily Calorie Estimate</span>
            <Flame size={18} className="text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2">
            {caloriesTarget ? `${caloriesTarget.toLocaleString()} kcal` : 'Not set yet'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {metrics?.bmr
              ? `BMR: ${metrics.bmr} kcal · BMI: ${metrics.bmi} (${metrics.bmiCategory})`
              : 'Enter age, height, weight & gender in Profile to compute.'}
          </p>
        </div>

        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Protein Reference</span>
            <Scale size={18} className="text-indigo-400" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2">
            {proteinGrams ? `~${proteinGrams} g / day` : 'Not set yet'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {weightKg
              ? `Calculated at ~1.6g/kg for ${weightKg} kg training recovery.`
              : 'Add weight in Profile to estimate daily protein intake.'}
          </p>
        </div>

        {/* Local Device Water Tracker */}
        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Hydration (This Device)</span>
            <Droplets size={18} className="text-cyan-400" />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-2xl font-extrabold text-cyan-300">
              {waterGlasses} / {waterGoalGlasses}{' '}
              <span className="text-xs font-semibold text-slate-400">glasses (250ml)</span>
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease water"
                onClick={() => updateWater(-1)}
                className="p-2 rounded-lg border border-white/15 hover:bg-white/10 text-slate-200"
              >
                <Minus size={14} />
              </button>
              <button
                type="button"
                aria-label="Increase water"
                onClick={() => updateWater(1)}
                className="p-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-2 rounded-full transition-all"
              style={{ width: `${Math.min(100, (waterGlasses / waterGoalGlasses) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Backend /api/nutrition Modules */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-white">
          Sports Nutrition Learning Modules
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-40 rounded-2xl bg-[#111829] border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : modules.length === 0 ? (
          <div className="bg-[#111829] border border-white/10 rounded-2xl p-8 text-center text-sm text-slate-400">
            No nutrition modules available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {modules.map((mod) => (
              <article
                key={mod.id || mod.title}
                className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-white">{mod.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{mod.description}</p>
                  </div>
                </div>

                {Array.isArray(mod.topics) && mod.topics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                    {mod.topics.map((topic) => (
                      <span
                        key={topic}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                      >
                        <CheckCircle2 size={12} /> {topic}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Nutrition;
