import React, { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { SUPPORTED_BACKEND_SPORTS, workoutsService } from '../services/workoutsService';
import { ActivityIllustration, PostureVisualizer2D } from '../components/common/PostureVisualizer2D';
import { AddToDailyModal } from '../components/common/AddToDailyModal';
import { Modal } from '../components/common/Modal';
import { getSportMedia } from '../utils/mediaCatalog';
import { getApiErrorMessage } from '../config/apiConfig';
import {
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Dumbbell,
  Eye,
  Save,
  Target,
} from 'lucide-react';

function parseRepsTarget(raw) {
  const match = String(raw || '').match(/(\d+)/);
  return match ? Number(match[1]) : 10;
}

export const SportDetail = () => {
  const { sportId } = useParams();
  const { user, updateUserProfile } = useContext(AuthContext);

  const sportInfo = SUPPORTED_BACKEND_SPORTS.find((s) => s.id === sportId);

  const [framework, setFramework] = useState(null);
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [savingFocus, setSavingFocus] = useState(false);

  const [postureExercise, setPostureExercise] = useState(null);
  const [dailyActivity, setDailyActivity] = useState(null);

  useEffect(() => {
    if (!sportInfo) {
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    setError('');
    workoutsService
      .getSportCatalog(sportInfo.id)
      .then((data) => {
        if (!active) return;
        setFramework(data.framework);
        setRoles(data.roles);
        const preferred =
          user?.preferredSport === sportInfo.name
            ? data.roles.find((r) => r.name === user?.preferredRole)
            : null;
        setSelectedRole(preferred || data.roles[0] || null);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Could not load sport details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [sportId, sportInfo?.id, sportInfo?.name, user?.preferredSport, user?.preferredRole]);

  const handleSaveFocus = async () => {
    if (!sportInfo || !selectedRole || savingFocus) return;
    setSavingFocus(true);
    setToast('');
    try {
      await updateUserProfile({
        trainingCategory: 'Sports',
        preferredSport: sportInfo.name,
        preferredRole: selectedRole.name,
      });
      setToast(`Saved training focus: ${sportInfo.name} · ${selectedRole.name}`);
    } catch (err) {
      setToast(getApiErrorMessage(err, 'Could not save focus.'));
    } finally {
      setSavingFocus(false);
    }
  };

  if (!sportInfo) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center space-y-3">
        <h1 className="text-2xl font-black text-white">Sport Not Supported</h1>
        <p className="text-sm text-slate-400">
          This sport program is not currently available.
        </p>
        <Link to="/sports" className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-400 hover:underline">
          <ArrowLeft size={15} /> Back to Sports Hub
        </Link>
      </div>
    );
  }

  const exercises = selectedRole?.typesOfExercises || [];
  const timetable = selectedRole?.weeklyTimetable || [];
  const trainingTypes = selectedRole?.typeOfTraining || [];
  const sportMedia = getSportMedia(sportInfo.id);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <Link to="/sports" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white">
        <ArrowLeft size={14} /> Back to Sports Hub
      </Link>

      {/* Header with Reference Sport Photo */}
      <div className="bg-[#111829]/95 border border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch shadow-2xl">
        <div className="md:col-span-5 relative min-h-[210px]">
          <img
            src={sportMedia.image}
            alt={sportMedia.alt}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#111829]/30 to-[#111829] hidden md:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111829] via-transparent to-transparent md:hidden" />
        </div>
        <div className="md:col-span-7 p-6 sm:p-7 space-y-3 flex flex-col justify-center">
          <span className={`self-start text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border ${sportMedia.badgeClass}`}>
            {sportInfo.category} · Reference Training Zone
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {sportInfo.name} Training Program
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">{sportInfo.tagline}</p>
          {selectedRole && (
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={savingFocus}
                onClick={handleSaveFocus}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold shadow-lg shadow-orange-500/20 transition"
              >
                <Save size={14} />
                {savingFocus ? 'Saving…' : `Set ${selectedRole.name} as My Focus`}
              </button>
              <button
                type="button"
                onClick={() =>
                  setPostureExercise({
                    name: `${sportInfo.name} — ${selectedRole.name}`,
                    category: sportInfo.name,
                    equipment: sportInfo.name,
                    instructions: selectedRole.description || sportInfo.tagline,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 text-xs font-bold transition"
              >
                <Eye size={14} /> Launch 3D Sport Posture
              </button>
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div role="status" className="bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} /> {toast}
        </div>
      )}

      {error && (
        <div role="alert" className="bg-rose-500/15 border border-rose-400/30 text-rose-200 p-3.5 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-[#111829] border border-white/10 rounded-2xl p-8 text-center text-sm text-slate-400">
          Loading {sportInfo.name} disciplines, exercises, and timetable…
        </div>
      ) : (
        <>
          {/* Discipline / Role Selector */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white">
              Select Discipline / Player Role ({roles.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {roles.map((role) => {
                const active = selectedRole?.id === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`p-4 rounded-2xl border text-left transition ${
                      active
                        ? 'bg-gradient-to-br from-orange-500/20 to-rose-500/10 border-orange-400/50 shadow-lg'
                        : 'bg-[#111829] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <p className="text-sm font-bold text-white">{role.name}</p>
                    {role.subtitle && <p className="text-xs text-slate-400 mt-0.5">{role.subtitle}</p>}
                    <p className="text-[11px] font-semibold text-cyan-300 mt-2">
                      {role.typesOfExercises?.length || 0} exercises · {role.weeklyTimetable?.length || 0} days
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {selectedRole && (
            <div className="space-y-6">
              {/* Role Overview & Training Pillars */}
              <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
                <div>
                  <h2 className="text-xl font-extrabold text-white">{selectedRole.name}</h2>
                  {selectedRole.description && (
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">{selectedRole.description}</p>
                  )}
                </div>

                {trainingTypes.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    {trainingTypes.map((t, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-[#0a0f1d] border border-white/10">
                        <p className="text-xs font-bold text-cyan-300">{t.title}</p>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{t.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Exercises & Drills Grid */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-white">
                    Exercises &amp; Drills ({exercises.length})
                  </h2>
                  <span className="text-xs text-slate-400">
                    Inspect 3D posture or add directly to your daily training log
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {exercises.map((ex, idx) => {
                    const benefit = ex.athleteBenefit || ex.racerBenefit || ex.swimmerBenefit;
                    const normalized = {
                      name: ex.name,
                      category: ex.category || 'Sport Drill',
                      trainingCategory: 'Sports',
                      sportName: sportInfo.name,
                      roleName: selectedRole.name,
                      equipment: ex.equipment,
                      primaryMuscle: ex.primaryMuscle,
                      instructions: ex.instructions,
                      description: benefit,
                      defaultSets: ex.prescription?.sets || 3,
                      defaultReps: parseRepsTarget(ex.prescription?.repsOrDuration),
                      type: 'drill',
                    };

                    return (
                      <article
                        key={ex.refId || ex.name || idx}
                        className="kinetiq-card rounded-2xl p-4 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
                      >
                        <div className="space-y-3">
                          <ActivityIllustration activity={normalized} stageIndex={1} />

                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300">
                              {ex.category || 'Drill'}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-base font-extrabold text-white">{ex.name}</h3>
                            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{ex.instructions}</p>
                          </div>

                          <div className="bg-[#0a0f1d] border border-white/10 rounded-xl p-3 text-xs space-y-1">
                            <p className="text-slate-300 flex items-center gap-1.5">
                              <Target size={13} className="text-emerald-400 shrink-0" />
                              <strong className="text-white">Target:</strong> {ex.primaryMuscle}
                              {ex.secondaryMuscles?.length ? ` (${ex.secondaryMuscles.join(', ')})` : ''}
                            </p>
                            <p className="text-slate-300 flex items-center gap-1.5">
                              <Dumbbell size={13} className="text-indigo-400 shrink-0" />
                              <strong className="text-white">Equipment:</strong> {ex.equipment}
                            </p>
                            {ex.prescription && (
                              <p className="text-slate-300 flex items-center gap-1.5">
                                <Clock size={13} className="text-cyan-400 shrink-0" />
                                <strong className="text-white">Dose:</strong> {ex.prescription.sets} sets × {ex.prescription.repsOrDuration}
                                {ex.prescription.restSeconds ? ` · ${ex.prescription.restSeconds}s rest` : ''}
                              </p>
                            )}
                            {benefit && <p className="text-emerald-300 pt-1 font-medium">{benefit}</p>}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => setPostureExercise(normalized)}
                            className="py-2 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                          >
                            <Eye size={14} /> 3D Pose
                          </button>
                          <button
                            type="button"
                            onClick={() => setDailyActivity(normalized)}
                            className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                          >
                            <CalendarPlus size={14} /> Add Daily
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* Weekly Timetable */}
              {timetable.length > 0 && (
                <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
                  <div>
                    <h2 className="text-lg font-extrabold text-white">
                      {selectedRole.name} Weekly Schedule
                    </h2>
                    <p className="text-xs text-slate-400">
                      7-day conditioning &amp; skill timetable.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {timetable.map((dayItem, idx) => (
                      <div key={dayItem.day || idx} className="p-4 rounded-xl bg-[#0a0f1d] border border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold uppercase text-orange-400">
                            {dayItem.day}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-200">
                            {dayItem.sessionType}
                          </span>
                        </div>
                        {dayItem.details && <p className="text-xs text-slate-300 leading-relaxed">{String(dayItem.details).replace(/\s*->\s*/g, ' → ')}</p>}
                        {dayItem.morning && (
                          <p className="text-xs text-slate-300">
                            <strong className="text-white">Morning:</strong> {dayItem.morning}
                          </p>
                        )}
                        {dayItem.evening && (
                          <p className="text-xs text-slate-300">
                            <strong className="text-white">Evening:</strong> {dayItem.evening}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Cricket Schedule Framework if present */}
              {framework && (
                <section className="bg-indigo-500/10 border border-indigo-400/25 rounded-2xl p-6 space-y-3">
                  <h2 className="text-base font-bold text-indigo-200">Daily Conditioning Framework</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {(framework.morningFlow || []).map((step, i) => (
                      <div key={i} className="bg-[#0a0f1d] border border-indigo-400/20 rounded-xl p-3.5 text-xs space-y-1">
                        <p className="font-bold text-indigo-300">{step.phase}</p>
                        {step.drills && <p className="text-slate-300">{step.drills.join(', ')}</p>}
                        {step.focus && <p className="text-slate-300">{step.focus.join(', ')}</p>}
                        {step.dailyThemes && (
                          <ul className="space-y-0.5 text-slate-300">
                            {step.dailyThemes.map((t) => (
                              <li key={t.day}>{t.day}: {t.theme} ({t.hrZone})</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={Boolean(postureExercise)}
        onClose={() => setPostureExercise(null)}
        title={postureExercise?.name || 'Posture Guide'}
      >
        {postureExercise && <PostureVisualizer2D activity={postureExercise} />}
      </Modal>

      <AddToDailyModal
        isOpen={Boolean(dailyActivity)}
        onClose={() => setDailyActivity(null)}
        activity={dailyActivity}
      />
    </div>
  );
};

export default SportDetail;
