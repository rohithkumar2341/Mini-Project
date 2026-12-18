import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { SUPPORTED_BACKEND_SPORTS, workoutsService } from '../services/workoutsService';
import { userDetailsService } from '../services/userDetailsService';
import {
  ACTIVITY_LEVEL_OPTIONS,
  EXPERIENCE_LEVELS,
  GENDER_OPTIONS,
  PROFILE_GOALS,
  TRAINING_CATEGORIES,
  getApiErrorMessage,
} from '../config/apiConfig';
import { CheckCircle2, HeartPulse, Save, ShieldCheck, User } from 'lucide-react';

export const Profile = () => {
  const { user, isAdmin, updateUserProfile } = useContext(AuthContext);

  const [name, setName] = useState(user?.name || '');
  const [trainingCategory, setTrainingCategory] = useState(user?.trainingCategory || 'General Fitness');
  const [preferredSport, setPreferredSport] = useState(user?.preferredSport || 'General Fitness');
  const [preferredRole, setPreferredRole] = useState(user?.preferredRole || '');
  const [goal, setGoal] = useState(user?.goal || PROFILE_GOALS[0].title);
  const [experience, setExperience] = useState(user?.experience || 'Beginner');
  const [roles, setRoles] = useState([]);

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Body Details State (/api/user-details)
  const [age, setAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [gender, setGender] = useState('male');
  const [activityLevel, setActivityLevel] = useState('moderate');
  const [metrics, setMetrics] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(true);
  const [detailsSaving, setDetailsSaving] = useState(false);
  const [detailsError, setDetailsError] = useState('');
  const [detailsSuccess, setDetailsSuccess] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setTrainingCategory(user?.trainingCategory || 'General Fitness');
    setPreferredSport(user?.preferredSport || 'General Fitness');
    setPreferredRole(user?.preferredRole || '');
    setGoal(user?.goal || PROFILE_GOALS[0].title);
    setExperience(user?.experience || 'Beginner');
  }, [user]);

  useEffect(() => {
    if (trainingCategory !== 'Sports') {
      setRoles([]);
      return undefined;
    }
    const sportObj = SUPPORTED_BACKEND_SPORTS.find((s) => s.name === preferredSport);
    if (!sportObj) {
      setRoles([]);
      return undefined;
    }
    let active = true;
    workoutsService
      .getSportCatalog(sportObj.id)
      .then(({ roles: list }) => {
        if (active) setRoles(list);
      })
      .catch(() => {
        if (active) setRoles([]);
      });
    return () => { active = false; };
  }, [trainingCategory, preferredSport]);

  useEffect(() => {
    let active = true;
    setDetailsLoading(true);
    userDetailsService
      .getUserDetails()
      .then((res) => {
        if (!active) return;
        const d = res.details || {};
        setAge(d.age ?? '');
        setHeightCm(d.heightCm ?? '');
        setWeightKg(d.weightKg ?? '');
        setGender(d.gender || 'male');
        setActivityLevel(d.activityLevel || 'moderate');
        setMetrics(res.metrics || null);
      })
      .catch((err) => {
        if (active) setDetailsError(getApiErrorMessage(err, 'Could not load body details.'));
      })
      .finally(() => {
        if (active) setDetailsLoading(false);
      });
    return () => { active = false; };
  }, [user?.id]);

  const handleCategoryChange = (value) => {
    setTrainingCategory(value);
    if (value === 'Sports') {
      const nextSport =
        preferredSport && preferredSport !== 'General Fitness' ? preferredSport : 'Cricket';
      setPreferredSport(nextSport);
    } else {
      setPreferredSport('General Fitness');
      setPreferredRole('');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    const cleanName = name.trim();
    if (cleanName.length < 2 || cleanName.length > 60) {
      setProfileError('Name must contain 2–60 characters.');
      return;
    }
    setProfileSaving(true);
    try {
      await updateUserProfile({
        name: cleanName,
        trainingCategory,
        preferredSport: trainingCategory === 'Sports' ? preferredSport : 'General Fitness',
        preferredRole: trainingCategory === 'Sports' ? preferredRole : '',
        goal,
        experience,
      });
      setProfileSuccess('Profile preferences saved to your account.');
    } catch (err) {
      setProfileError(getApiErrorMessage(err, 'Could not save profile preferences.'));
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSaveBodyDetails = async (e) => {
    e.preventDefault();
    setDetailsError('');
    setDetailsSuccess('');

    const a = Number(age);
    const h = Number(heightCm);
    const w = Number(weightKg);
    if (!Number.isInteger(a) || a < 10 || a > 120) {
      setDetailsError('Age must be a whole number between 10 and 120.');
      return;
    }
    if (!Number.isFinite(h) || h < 50 || h > 280) {
      setDetailsError('Height (cm) must be between 50 and 280.');
      return;
    }
    if (!Number.isFinite(w) || w < 20 || w > 400) {
      setDetailsError('Weight (kg) must be between 20 and 400.');
      return;
    }

    setDetailsSaving(true);
    try {
      const res = await userDetailsService.saveUserDetails({
        age: a,
        heightCm: h,
        weightKg: w,
        gender,
        activityLevel,
      });
      setMetrics(res.metrics || null);
      setDetailsSuccess(res.message || 'Body details saved and metrics recalculated.');
    } catch (err) {
      setDetailsError(getApiErrorMessage(err, 'Could not save body details.'));
    } finally {
      setDetailsSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-orange-400">
            Account &amp; Biometrics
          </span>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-0.5">
            Profile &amp; Body Details
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your body metrics and personal training preferences.
          </p>
        </div>
        {isAdmin && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-bold">
            <ShieldCheck size={14} /> Administrator Account
          </span>
        )}
      </div>

      {/* Body Details & Metrics Card (placed first for easy access) */}
      <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <HeartPulse size={18} className="text-emerald-400" />
            <h2 className="text-base font-bold text-white">Body Details &amp; Calorie Calculator</h2>
          </div>
          {detailsLoading && <span className="text-xs text-slate-400">Loading…</span>}
        </div>

        {detailsSuccess && (
          <div className="bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 size={16} /> {detailsSuccess}
          </div>
        )}
        {detailsError && (
          <div role="alert" className="bg-rose-500/15 border border-rose-400/30 text-rose-200 p-3 rounded-xl text-xs font-medium">
            {detailsError}
          </div>
        )}

        <form onSubmit={handleSaveBodyDetails} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="bd-age" className="block text-xs font-bold text-slate-300 mb-1">
                Age (10–120 years)
              </label>
              <input
                id="bd-age"
                type="number"
                min={10}
                max={120}
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 24"
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="bd-height" className="block text-xs font-bold text-slate-300 mb-1">
                Height (50–280 cm)
              </label>
              <input
                id="bd-height"
                type="number"
                min={50}
                max={280}
                step="0.1"
                required
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="e.g. 176"
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="bd-weight" className="block text-xs font-bold text-slate-300 mb-1">
                Weight (20–400 kg)
              </label>
              <input
                id="bd-weight"
                type="number"
                min={20}
                max={400}
                step="0.1"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g. 72"
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="bd-gender" className="block text-xs font-bold text-slate-300 mb-1">
                Gender
              </label>
              <select
                id="bd-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g.value} value={g.value}>{g.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bd-activity" className="block text-xs font-bold text-slate-300 mb-1">
                Activity Level
              </label>
              <select
                id="bd-activity"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white"
              >
                {ACTIVITY_LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={detailsSaving}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
          >
            <Save size={14} /> {detailsSaving ? 'Calculating…' : 'Save & Calculate Metrics'}
          </button>
        </form>

        {metrics?.bmi && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/10">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/25">
              <p className="text-[11px] font-bold uppercase text-emerald-300">Body Mass Index</p>
              <p className="text-2xl font-black text-white mt-1">{metrics.bmi}</p>
              <p className="text-xs font-semibold text-emerald-400">{metrics.bmiCategory}</p>
            </div>
            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-400/25">
              <p className="text-[11px] font-bold uppercase text-indigo-300">Basal Metabolic Rate</p>
              <p className="text-2xl font-black text-white mt-1">{metrics.bmr ?? '—'} kcal</p>
              <p className="text-xs text-indigo-300">Resting energy / day</p>
            </div>
            <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-400/25">
              <p className="text-[11px] font-bold uppercase text-cyan-300">Daily Calorie Target</p>
              <p className="text-2xl font-black text-white mt-1">{metrics.dailyCalories ?? '—'} kcal</p>
              <p className="text-xs text-cyan-300">{metrics.estimateNote || 'Activity-adjusted estimate'}</p>
            </div>
          </div>
        )}
      </section>

      {/* Training Preferences Card */}
      <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <User size={18} className="text-indigo-400" />
          <h2 className="text-base font-bold text-white">Training Profile &amp; Preferences</h2>
        </div>

        {profileSuccess && (
          <div className="bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 size={16} /> {profileSuccess}
          </div>
        )}
        {profileError && (
          <div role="alert" className="bg-rose-500/15 border border-rose-400/30 text-rose-200 p-3 rounded-xl text-xs font-medium">
            {profileError}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-bold text-slate-300 mb-1">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                minLength={2}
                maxLength={60}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-xs font-bold text-slate-300 mb-1">
                Email (Account Identifier)
              </label>
              <input
                id="prof-email"
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl text-sm text-slate-400"
              />
            </div>

            <div>
              <label htmlFor="prof-cat" className="block text-xs font-bold text-slate-300 mb-1">
                Primary Training Category
              </label>
              <select
                id="prof-cat"
                value={trainingCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white"
              >
                {TRAINING_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-sport" className="block text-xs font-bold text-slate-300 mb-1">
                Preferred Sport
              </label>
              <select
                id="prof-sport"
                disabled={trainingCategory !== 'Sports'}
                value={preferredSport === 'General Fitness' ? '' : preferredSport}
                onChange={(e) => {
                  setPreferredSport(e.target.value);
                  setPreferredRole('');
                }}
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white disabled:opacity-50"
              >
                <option value="">General Fitness</option>
                {SUPPORTED_BACKEND_SPORTS.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-role" className="block text-xs font-bold text-slate-300 mb-1">
                Discipline / Role (Sports)
              </label>
              <select
                id="prof-role"
                disabled={trainingCategory !== 'Sports' || !roles.length}
                value={preferredRole}
                onChange={(e) => setPreferredRole(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white disabled:opacity-50"
              >
                {roles.length ? (
                  <>
                    <option value="">Select role</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.name}>{r.name}</option>
                    ))}
                  </>
                ) : (
                  <option value="">Not required</option>
                )}
              </select>
            </div>

            <div className="md:col-span-2">
              <span className="block text-xs font-bold text-slate-300 mb-2">
                Experience Level
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {EXPERIENCE_LEVELS.map((l) => {
                  const selected = experience === l.title;
                  const tone =
                    l.title === 'Beginner'
                      ? selected
                        ? 'bg-gradient-to-r from-emerald-500/25 to-teal-500/15 border-emerald-400 text-emerald-200 ring-2 ring-emerald-400/25'
                        : 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200 hover:bg-emerald-500/15'
                      : l.title === 'Intermediate'
                        ? selected
                          ? 'bg-gradient-to-r from-amber-500/25 to-orange-500/15 border-amber-400 text-amber-200 ring-2 ring-amber-400/25'
                          : 'bg-amber-500/10 border-amber-400/25 text-amber-200 hover:bg-amber-500/15'
                        : selected
                          ? 'bg-gradient-to-r from-rose-500/25 to-violet-500/15 border-rose-400 text-rose-200 ring-2 ring-rose-400/25'
                          : 'bg-rose-500/10 border-rose-400/25 text-rose-200 hover:bg-rose-500/15';
                  return (
                    <button
                      key={l.title}
                      type="button"
                      onClick={() => setExperience(l.title)}
                      className={`text-left p-3 rounded-xl border transition-all ${tone}`}
                    >
                      <p className="text-xs font-black">{l.title}</p>
                      <p className="text-[11px] text-slate-300/90 mt-0.5 leading-snug">{l.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="prof-goal" className="block text-xs font-bold text-slate-300 mb-1">
                Training Goal
              </label>
              <select
                id="prof-goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white"
              >
                {PROFILE_GOALS.map((g) => (
                  <option key={g.title} value={g.title}>{g.title}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={profileSaving}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
          >
            <Save size={14} /> {profileSaving ? 'Saving…' : 'Save Preferences'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Profile;
