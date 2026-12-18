import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export const MetricCard = ({ label, value, detail = 'Synced with account', icon: Icon, tone = 'emerald' }) => {
  const tones = {
    emerald: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
    indigo: 'bg-indigo-500/15 border-indigo-400/30 text-indigo-300',
    amber: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
    sky: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300',
    rose: 'bg-rose-500/15 border-rose-400/30 text-rose-300',
  };

  const borders = {
    emerald: 'hover:border-emerald-400/40',
    indigo: 'hover:border-indigo-400/40',
    amber: 'hover:border-amber-400/40',
    sky: 'hover:border-cyan-400/40',
    rose: 'hover:border-rose-400/40',
  };

  return (
    <article
      className={`bg-[#111829]/95 border border-white/10 ${borders[tone] || borders.emerald} rounded-2xl p-4 sm:p-5 shadow-lg shadow-black/20 flex flex-col justify-between gap-3 transition`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-400">{label}</span>
        {Icon ? (
          <span className={`w-9 h-9 rounded-xl border grid place-items-center ${tones[tone] || tones.emerald}`}>
            <Icon size={16} />
          </span>
        ) : (
          <ArrowUpRight size={15} className="text-slate-400" />
        )}
      </div>
      <div>
        <div className="text-2xl font-black text-white tabular-nums">{value}</div>
        <p className="text-xs text-slate-400 mt-1">{detail}</p>
      </div>
    </article>
  );
};

export default MetricCard;
