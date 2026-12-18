import React, { useContext, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, AlertTriangle, Plus, ListChecks } from 'lucide-react';
import { Modal } from './Modal';
import { WorkoutContext } from '../../context/WorkoutContext';
import { TRAINING_CATEGORIES, formatLocalDate, getApiErrorMessage } from '../../config/apiConfig';

export const AddToDailyModal = ({ isOpen, onClose, activity, defaultDate }) => {
  const { sessions, plans, logSession, saveAndActivatePlan } = useContext(WorkoutContext);

  const [date, setDate] = useState(defaultDate || formatLocalDate());
  const [trainingCategory, setTrainingCategory] = useState('General Fitness');
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);
  const [durationMins, setDurationMins] = useState(15);
  const [targetPlanKey, setTargetPlanKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isOpen || !activity) return;
    setDate(defaultDate || formatLocalDate());
    const cat = activity.trainingCategory;
    setTrainingCategory(TRAINING_CATEGORIES.includes(cat) ? cat : 'General Fitness');
    setSets(Number.isInteger(activity.defaultSets) ? activity.defaultSets : 3);
    setReps(Number.isInteger(activity.defaultReps) ? activity.defaultReps : 10);
    setDurationMins(Number.isInteger(activity.defaultMinutes) ? activity.defaultMinutes : 15);
    setTargetPlanKey('');
    setError('');
    setSuccess('');
  }, [isOpen, activity, defaultDate]);

  if (!activity) return null;

  const duplicateOnDate = sessions.some(
    (s) =>
      s.date === date &&
      String(s.name || '').trim().toLowerCase() === String(activity.name || '').trim().toLowerCase()
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setError('');
    setSuccess('');

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Please pick a valid date (YYYY-MM-DD).');
      return;
    }

    const cleanSets = Number(sets);
    const cleanReps = Number(reps);
    const cleanMins = Number(durationMins);
    if (!Number.isInteger(cleanSets) || cleanSets < 0 || cleanSets > 100) {
      setError('Sets must be a whole number between 0 and 100.');
      return;
    }
    if (!Number.isInteger(cleanReps) || cleanReps < 0 || cleanReps > 1000) {
      setError('Reps must be a whole number between 0 and 1000.');
      return;
    }
    if (!Number.isFinite(cleanMins) || cleanMins < 1 || cleanMins > 480) {
      setError('Duration must be between 1 and 480 minutes.');
      return;
    }

    setSaving(true);
    try {
      const saved = await logSession({
        name: activity.name,
        category: activity.category || trainingCategory,
        trainingCategory,
        sportName: activity.sportName || null,
        roleName: activity.roleName || null,
        type: activity.type || 'exercise',
        date,
        durationSecs: Math.round(cleanMins * 60),
        sets: cleanSets,
        reps: cleanReps,
      });

      if (targetPlanKey) {
        const chosenPlan = plans.find((p) => p.planKey === targetPlanKey);
        if (chosenPlan) {
          const existingDrills = Array.isArray(chosenPlan.drills) ? chosenPlan.drills : [];
          if (!existingDrills.includes(activity.name) && existingDrills.length < 30) {
            await saveAndActivatePlan(
              {
                ...chosenPlan,
                drills: [...existingDrills, activity.name],
              },
              Boolean(chosenPlan.isActive)
            );
          }
        }
      }

      setSuccess(
        saved?.pendingSync
          ? `"${activity.name}" saved locally for ${date} (will sync when online).`
          : `"${activity.name}" added to your daily log for ${date}!`
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save activity to your daily schedule.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add to Daily Training"
      subtitle="Save this exercise, workout, or drill directly into your account schedule."
      maxWidth="max-w-lg"
    >
      <div className="bg-[#0b1120] border border-white/10 rounded-xl p-3.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
          {activity.category || trainingCategory}
        </span>
        <h4 className="text-sm font-bold text-white mt-0.5">{activity.name}</h4>
        {activity.sportName && (
          <p className="text-xs text-slate-400 mt-0.5">
            {activity.sportName}
            {activity.roleName ? ` · ${activity.roleName}` : ''}
          </p>
        )}
      </div>

      {duplicateOnDate && !success && (
        <div className="flex items-start gap-2.5 bg-amber-500/15 border border-amber-400/30 text-amber-200 rounded-xl p-3 text-xs">
          <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-400" />
          <span>
            You already logged <strong>{activity.name}</strong> on <strong>{date}</strong>. You can pick a different date or log an extra session.
          </span>
        </div>
      )}

      {error && (
        <div role="alert" className="bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl p-3 text-xs font-medium">
          {error}
        </div>
      )}

      {success ? (
        <div className="space-y-4">
          <div role="status" className="bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 rounded-xl p-4 text-xs flex items-start gap-2.5">
            <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-white">Saved to Account</p>
              <p className="mt-0.5">{success}</p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white text-xs font-bold transition"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="daily-date" className="block text-xs font-semibold text-slate-300 mb-1">
                Target Date
              </label>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  id="daily-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-orange-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="daily-category" className="block text-xs font-semibold text-slate-300 mb-1">
                Training Category
              </label>
              <select
                id="daily-category"
                value={trainingCategory}
                onChange={(e) => setTrainingCategory(e.target.value)}
                className="w-full px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-orange-400"
              >
                {TRAINING_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="daily-sets" className="block text-xs font-semibold text-slate-300 mb-1">
                Sets / Rounds
              </label>
              <input
                id="daily-sets"
                type="number"
                min={0}
                max={100}
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                className="w-full px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-orange-400"
              />
            </div>

            <div>
              <label htmlFor="daily-reps" className="block text-xs font-semibold text-slate-300 mb-1">
                Reps / Targets
              </label>
              <input
                id="daily-reps"
                type="number"
                min={0}
                max={1000}
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                className="w-full px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-orange-400"
              />
            </div>

            <div>
              <label htmlFor="daily-mins" className="block text-xs font-semibold text-slate-300 mb-1">
                Minutes
              </label>
              <input
                id="daily-mins"
                type="number"
                min={1}
                max={480}
                value={durationMins}
                onChange={(e) => setDurationMins(e.target.value)}
                className="w-full px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-orange-400"
              />
            </div>
          </div>

          {plans.length > 0 && (
            <div>
              <label htmlFor="daily-plan" className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <ListChecks size={13} className="text-indigo-400" />
                Also append to a Training Plan (optional)
              </label>
              <select
                id="daily-plan"
                value={targetPlanKey}
                onChange={(e) => setTargetPlanKey(e.target.value)}
                className="w-full px-3 py-2 bg-[#0b1120] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-orange-400"
              >
                <option value="">Do not modify a training plan</option>
                {plans.map((plan) => (
                  <option key={plan.planKey} value={plan.planKey}>
                    {plan.title} {plan.isActive ? '(Active)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 disabled:opacity-50 text-white text-xs font-bold transition"
            >
              <Plus size={15} /> {saving ? 'Saving…' : 'Save to Daily Basis'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default AddToDailyModal;
