import React, { useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { userDetailsService } from '../services/userDetailsService';
import {
  ACTIVITY_LEVEL_OPTIONS,
  GENDER_OPTIONS,
  getApiErrorMessage,
} from '../config/apiConfig';
import { ArrowRight, Flame, HeartPulse, Ruler, Scale, Sparkles, User } from 'lucide-react';

const MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  extra: 1.9,
};

export const Onboarding = () => {
  const { user, updateUserProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  const [age, setAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [gender, setGender] = useState('male');
  const [activityLevel, setActivityLevel] = useState('moderate');

  const [saving, setSaving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const livePreview = useMemo(() => {
    const a = Number(age);
    const h = Number(heightCm);
    const w = Number(weightKg);
    if (!Number.isFinite(h) || h < 50 || h > 280 || !Number.isFinite(w) || w < 20 || w > 400) {
      return null;
    }
    const hm = h / 100;
    const bmi = Math.round((w / (hm * hm)) * 10) / 10;
    const bmiCategory =
      bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obese';

    let dailyCalories = null;
    if (Number.isInteger(a) && a >= 10 && a <= 120) {
      const offset = gender === 'male' ? 5 : gender === 'female' ? -161 : -78;
      const bmr = 10 * w + 6.25 * h - 5 * a + offset;
      dailyCalories = Math.round(bmr * (MULTIPLIERS[activityLevel] || 1.55));
    }
    return { bmi, bmiCategory, dailyCalories };
  }, [age, heightCm, weightKg, gender, activityLevel]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || skipping) return;
    setErrorMsg('');

    const a = Number(age);
    const h = Number(heightCm);
    const w = Number(weightKg);

    if (!Number.isInteger(a) || a < 10 || a > 120) {
      setErrorMsg('Please enter a valid age (whole number between 10 and 120).');
      return;
    }
    if (!Number.isFinite(h) || h < 50 || h > 280) {
      setErrorMsg('Please enter a valid height in cm (between 50 and 280).');
      return;
    }
    if (!Number.isFinite(w) || w < 20 || w > 400) {
      setErrorMsg('Please enter a valid weight in kg (between 20 and 400).');
      return;
    }

    setSaving(true);
    try {
      await userDetailsService.saveUserDetails({
        age: a,
        heightCm: h,
        weightKg: w,
        gender,
        activityLevel,
      });
      await updateUserProfile({ isOnboarded: true });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Could not save your details. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    if (saving || skipping) return;
    setSkipping(true);
    setErrorMsg('');
    try {
      await updateUserProfile({ isOnboarded: true });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Could not continue to dashboard.'));
    } finally {
      setSkipping(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#080d1a] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Ambient colorful gradient orbs */}
      <div className="pointer-events-none absolute -top-28 -left-24 w-80 h-80 rounded-full bg-orange-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 w-96 h-96 rounded-full bg-indigo-500/15 blur-3xl" />

      <div className="relative bg-[#111829]/95 backdrop-blur-xl border border-white/10 w-full max-w-2xl rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-orange-500 via-rose-500 to-cyan-400" />
        </div>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-orange-400">
              <Sparkles size={14} /> Quick Athlete Profile
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Tell us your details, {user?.name || 'Athlete'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Enter your age, height, weight, gender, and activity level to unlock personalized BMI &amp; calorie guidance.
            </p>
          </div>

          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white grid place-items-center shadow-lg shadow-orange-500/20 shrink-0">
            <HeartPulse size={22} />
          </span>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl p-3 text-xs font-medium"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#0b1120] border border-white/10 rounded-2xl p-3.5 focus-within:border-orange-400/60 transition">
              <label htmlFor="onboard-age" className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-2">
                <User size={13} className="text-orange-400" /> Age (years)
              </label>
              <input
                id="onboard-age"
                type="number"
                required
                min={10}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 22"
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
              />
            </div>

            <div className="bg-[#0b1120] border border-white/10 rounded-2xl p-3.5 focus-within:border-cyan-400/60 transition">
              <label htmlFor="onboard-height" className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-2">
                <Ruler size={13} className="text-cyan-400" /> Height (cm)
              </label>
              <input
                id="onboard-height"
                type="number"
                required
                min={50}
                max={280}
                step="0.1"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="e.g. 175"
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="bg-[#0b1120] border border-white/10 rounded-2xl p-3.5 focus-within:border-emerald-400/60 transition">
              <label htmlFor="onboard-weight" className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-2">
                <Scale size={13} className="text-emerald-400" /> Weight (kg)
              </label>
              <input
                id="onboard-weight"
                type="number"
                required
                min={20}
                max={400}
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g. 70"
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="onboard-gender" className="block text-xs font-bold text-slate-300 mb-1.5">
                Gender
              </label>
              <select
                id="onboard-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-[#0b1120] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="onboard-activity" className="block text-xs font-bold text-slate-300 mb-1.5">
                Activity Level
              </label>
              <select
                id="onboard-activity"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
                className="w-full bg-[#0b1120] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400"
              >
                {ACTIVITY_LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {livePreview && (
            <div className="grid grid-cols-2 gap-3 bg-gradient-to-r from-indigo-500/10 via-cyan-500/10 to-emerald-500/10 border border-cyan-400/25 rounded-2xl p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  Live BMI Estimate
                </p>
                <p className="text-xl font-black text-white mt-0.5">
                  {livePreview.bmi}{' '}
                  <span className="text-xs font-semibold text-emerald-300">
                    ({livePreview.bmiCategory})
                  </span>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1">
                  <Flame size={12} /> Daily Calorie Estimate
                </p>
                <p className="text-xl font-black text-white mt-0.5">
                  {livePreview.dailyCalories ? `${livePreview.dailyCalories} kcal` : 'Enter age'}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              disabled={saving || skipping}
              onClick={handleSkip}
              className="sm:w-40 py-3 px-4 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold transition"
            >
              {skipping ? 'Opening…' : 'Skip for now'}
            </button>
            <button
              type="submit"
              disabled={saving || skipping}
              className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 disabled:opacity-60 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition"
            >
              {saving ? 'Saving Details…' : 'Save Details & Open Dashboard'}
              {!saving && <ArrowRight size={16} />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;
