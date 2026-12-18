import React from 'react';
import { BarChart3 } from 'lucide-react';

export const ActivityOverviewChart = ({ dailyActivity = [] }) => {
  const totalMinutes = dailyActivity.reduce((sum, item) => sum + (item.minutes || 0), 0);
  const totalSessions = dailyActivity.reduce((sum, item) => sum + (item.count || 0), 0);
  const maxVal = Math.max(30, ...dailyActivity.map((item) => item.minutes || 0));

  return (
    <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 lg:p-6 space-y-4 shadow-lg shadow-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <BarChart3 size={14} /> Last 7 Days Training
          </span>
          <h2 className="text-base font-bold text-white mt-0.5">Recorded Minutes &amp; Sessions</h2>
        </div>
        <div className="flex gap-5 text-right">
          <div>
            <p className="text-xl font-black text-white">{totalSessions}</p>
            <p className="text-[11px] text-slate-400">Sessions</p>
          </div>
          <div>
            <p className="text-xl font-black text-orange-300">{totalMinutes} min</p>
            <p className="text-[11px] text-slate-400">Total time</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 items-end pt-2 border-b border-white/10 pb-3">
        {dailyActivity.map((day) => {
          const pct = day.minutes ? Math.max(10, (day.minutes / maxVal) * 100) : 5;
          return (
            <div key={day.key} className="min-w-0 text-center space-y-1.5">
              <div className="h-28 flex items-end justify-center">
                <div
                  title={`${day.label}: ${day.minutes} min (${day.count} sessions)`}
                  className={`w-full max-w-10 rounded-t-lg transition-all ${
                    day.minutes
                      ? 'bg-gradient-to-t from-indigo-500 via-cyan-400 to-emerald-400 shadow-sm shadow-cyan-500/30'
                      : 'bg-slate-800/80'
                  }`}
                  style={{ height: `${pct}%` }}
                />
              </div>
              <p className="text-[11px] font-semibold text-slate-300">{day.label}</p>
              <p className="text-[10px] text-slate-500">{day.count} sess</p>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-400">
        Computed directly from your saved workout sessions for the past 7 calendar days.
      </p>
    </section>
  );
};

export default ActivityOverviewChart;
