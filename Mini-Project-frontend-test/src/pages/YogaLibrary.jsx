import React, { useEffect, useMemo, useState } from 'react';
import { parseYogaAsanas, workoutsService } from '../services/workoutsService';
import { ActivityIllustration, PostureVisualizer2D } from '../components/common/PostureVisualizer2D';
import { AddToDailyModal } from '../components/common/AddToDailyModal';
import { Modal } from '../components/common/Modal';
import { DISCIPLINE_MEDIA } from '../utils/mediaCatalog';
import { getApiErrorMessage } from '../config/apiConfig';
import { CalendarPlus, Eye, Flame, Search } from 'lucide-react';

const YOGA_LEVEL_STYLES = {
  All: {
    dot: 'bg-cyan-400',
    active: 'bg-gradient-to-r from-cyan-500 to-indigo-500 border-cyan-300/60 text-white shadow-lg shadow-cyan-500/20',
    idle: 'bg-[#111829] border-white/15 text-slate-300 hover:border-cyan-400/50',
  },
  Beginner: {
    dot: 'bg-emerald-400',
    active: 'bg-gradient-to-r from-emerald-500 to-teal-500 border-emerald-300/60 text-white shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-400/30',
    idle: 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200 hover:bg-emerald-500/20',
    badge: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200',
  },
  Intermediate: {
    dot: 'bg-amber-400',
    active: 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-300/60 text-white shadow-lg shadow-amber-500/25 ring-2 ring-amber-400/30',
    idle: 'bg-amber-500/10 border-amber-400/30 text-amber-200 hover:bg-amber-500/20',
    badge: 'bg-amber-500/20 border-amber-400/40 text-amber-200',
  },
  Advanced: {
    dot: 'bg-rose-400',
    active: 'bg-gradient-to-r from-rose-500 to-violet-600 border-rose-300/60 text-white shadow-lg shadow-rose-500/25 ring-2 ring-rose-400/30',
    idle: 'bg-rose-500/10 border-rose-400/30 text-rose-200 hover:bg-rose-500/20',
    badge: 'bg-rose-500/20 border-rose-400/40 text-rose-200',
  },
};

export const YogaLibrary = () => {
  const [yogaRaw, setYogaRaw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [levelFilter, setLevelFilter] = useState('All');
  const [search, setSearch] = useState('');

  const [postureAsana, setPostureAsana] = useState(null);
  const [dailyAsana, setDailyAsana] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    workoutsService
      .getYogaLibrary()
      .then((data) => {
        if (active) setYogaRaw(data);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Could not load yoga library.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const asanas = useMemo(() => parseYogaAsanas(yogaRaw), [yogaRaw]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return asanas.filter((a) => {
      const matchLvl = levelFilter === 'All' || a.level === levelFilter;
      const matchQ =
        !q ||
        [a.sanskritName, a.englishName, a.description, a.benefits, a.level]
          .join(' ')
          .toLowerCase()
          .includes(q);
      return matchLvl && matchQ;
    });
  }, [asanas, levelFilter, search]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner with Yoga Reference Photo */}
      <div className="bg-[#111829]/95 border border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch shadow-2xl">
        <div className="md:col-span-5 relative min-h-[190px]">
          <img
            src={DISCIPLINE_MEDIA.yoga.image}
            alt={DISCIPLINE_MEDIA.yoga.alt}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#111829]/30 to-[#111829] hidden md:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111829] via-transparent to-transparent md:hidden" />
        </div>
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Flame size={14} /> Yoga &amp; Flexibility Studio
          </span>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-1">
            Classical Yoga Asana Catalog ({asanas.length} Asanas)
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
            Explore beginner, intermediate, and advanced yoga postures with interactive 360° 3D alignment models and add holds to your daily plan.
          </p>
        </div>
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
            placeholder="Search Sanskrit name, English name, or benefit…"
            className="w-full pl-10 pr-4 py-2.5 bg-[#111829] border border-white/15 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => {
            const st = YOGA_LEVEL_STYLES[lvl];
            const active = levelFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border whitespace-nowrap transition-all ${
                  active ? st.active : st.idle
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${active ? 'bg-white' : st.dot}`} />
                {lvl === 'All' ? 'All Levels' : lvl}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-slate-400">
        {loading ? 'Loading yoga library…' : `Showing ${filtered.length} of ${asanas.length} asanas`}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((a) => (
          <article
            key={a.id}
            className="kinetiq-card rounded-2xl p-4 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
          >
            <div className="space-y-3">
              <ActivityIllustration activity={a} stageIndex={1} />
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1.5 ${YOGA_LEVEL_STYLES[a.level]?.badge || 'bg-amber-500/15 border-amber-400/30 text-amber-300'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${YOGA_LEVEL_STYLES[a.level]?.dot || 'bg-amber-400'}`} />
                  {a.level}
                </span>
                <span className="text-[11px] font-mono text-slate-500">#{a.number}</span>
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">{a.sanskritName}</h2>
                <p className="text-xs font-semibold text-cyan-300">{a.englishName}</p>
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-3 leading-relaxed">
                  {a.description}
                </p>
                {a.benefits && (
                  <p className="text-[11px] text-emerald-300 mt-1.5 line-clamp-2">
                    <strong>Benefits:</strong> {a.benefits}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setPostureAsana(a)}
                className="py-2 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Eye size={14} /> 3D Pose
              </button>
              <button
                type="button"
                onClick={() => setDailyAsana({ ...a, defaultSets: 1, defaultReps: 0, defaultMinutes: 10 })}
                className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <CalendarPlus size={14} /> Add Daily
              </button>
            </div>
          </article>
        ))}
      </div>

      <Modal
        isOpen={Boolean(postureAsana)}
        onClose={() => setPostureAsana(null)}
        title={postureAsana?.englishName || 'Yoga Posture'}
        subtitle={postureAsana ? `${postureAsana.sanskritName} · ${postureAsana.categoryName}` : ''}
      >
        {postureAsana && (
          <div className="space-y-4">
            <PostureVisualizer2D activity={postureAsana} />
            <div className="bg-[#0b1120] border border-white/10 rounded-xl p-4 space-y-2 text-xs text-slate-300">
              <p><strong className="text-white">Instructions:</strong> {postureAsana.description}</p>
              {postureAsana.benefits && (
                <p><strong className="text-white">Benefits:</strong> {postureAsana.benefits}</p>
              )}
              {postureAsana.anatomicalFocus && (
                <p><strong className="text-white">Anatomical Focus:</strong> {postureAsana.anatomicalFocus}</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      <AddToDailyModal
        isOpen={Boolean(dailyAsana)}
        onClose={() => setDailyAsana(null)}
        activity={dailyAsana}
      />
    </div>
  );
};

export default YogaLibrary;
