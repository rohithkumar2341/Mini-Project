import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SUPPORTED_BACKEND_SPORTS, workoutsService } from '../services/workoutsService';
import { getSportMedia } from '../utils/mediaCatalog';
import { getApiErrorMessage } from '../config/apiConfig';
import { ChevronRight, RefreshCw, Search, Trophy } from 'lucide-react';

export const Sports = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sportMeta, setSportMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSports = async () => {
    setLoading(true);
    setError('');
    try {
      const [, ...catalogs] = await Promise.allSettled([
        workoutsService.getAthletics(),
        ...SUPPORTED_BACKEND_SPORTS.map((s) => workoutsService.getSportCatalog(s.id)),
      ]);

      const nextMeta = {};
      SUPPORTED_BACKEND_SPORTS.forEach((sport, idx) => {
        const result = catalogs[idx];
        if (result?.status === 'fulfilled') {
          const roles = result.value.roles || [];
          const exerciseCount = roles.reduce(
            (sum, r) => sum + (Array.isArray(r.typesOfExercises) ? r.typesOfExercises.length : 0),
            0
          );
          nextMeta[sport.id] = { rolesCount: roles.length, exerciseCount, loaded: true };
        } else {
          nextMeta[sport.id] = { rolesCount: 0, exerciseCount: 0, loaded: false };
        }
      });
      setSportMeta(nextMeta);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load sports catalog right now.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSports();
  }, []);

  const categories = ['All', ...new Set(SUPPORTED_BACKEND_SPORTS.map((s) => s.category))];

  const filtered = SUPPORTED_BACKEND_SPORTS.filter((sport) => {
    const matchesSearch = [sport.name, sport.category, sport.tagline]
      .join(' ')
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesCategory = selectedCategory === 'All' || sport.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
            <Trophy size={14} /> Athletics &amp; Sports Zone
          </span>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-0.5">
            Sports-Specific Training Hub
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Explore Cricket, Badminton, Tennis, Cycling, Swimming, Long Jump, and Shot Put with reference photography &amp; interactive 3D postures.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSports}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/10 text-xs font-bold text-slate-200 shrink-0"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Catalog
        </button>
      </div>

      {error && (
        <div role="alert" className="bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl p-3 text-xs font-medium">
          {error}
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sport (Cricket, Badminton, Tennis)…"
            aria-label="Search sports"
            className="w-full pl-10 pr-4 py-2.5 bg-[#111829] border border-white/15 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-400"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 border-transparent text-white shadow-sm'
                  : 'bg-[#111829] border-white/10 text-slate-300 hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#111829] border border-white/10 rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-bold text-white">No sports match your filter</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
            }}
            className="text-xs font-bold text-orange-400 hover:underline"
          >
            Clear search &amp; filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((sport) => {
            const meta = sportMeta[sport.id];
            const media = getSportMedia(sport.id);
            return (
              <Link
                key={sport.id}
                to={`/sports/${sport.id}`}
                className={`group bg-[#111829]/95 border border-white/10 ${media.glowClass} rounded-2xl overflow-hidden shadow-xl transition flex flex-col justify-between hover:-translate-y-0.5`}
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-slate-900">
                    <img
                      src={media.image}
                      alt={media.alt}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111829] via-[#111829]/25 to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border backdrop-blur-md ${media.badgeClass}`}>
                        {sport.category}
                      </span>
                    </div>
                    <span className="absolute bottom-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-slate-200">
                      {loading
                        ? 'Loading…'
                        : meta?.loaded
                          ? `${meta.rolesCount} roles · ${meta.exerciseCount} drills`
                          : 'Unavailable'}
                    </span>
                  </div>

                  <div className="p-5 pb-3">
                    <h2 className="text-xl font-black text-white group-hover:text-orange-300 transition">
                      {sport.name}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{sport.tagline}</p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-between text-xs font-extrabold text-orange-300">
                  <span>Open Roles, Drills &amp; 3D Postures</span>
                  <ChevronRight size={16} className="group-hover:translate-x-1 transition" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Sports;
