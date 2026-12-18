import React, { useState, useEffect, useContext, useRef } from 'react';
import { WorkoutContext } from '../../context/WorkoutContext';
import { PostureVisualizer3D } from './PostureVisualizer3D';
import { createClientUuid, formatLocalDate, formatTimerClock, getApiErrorMessage } from '../../config/apiConfig';
import { X, Play, Pause, CheckCircle, Timer, Plus, RotateCcw, Activity, Dumbbell, Wind, Moon } from 'lucide-react';

export const ExerciseTracker = ({ exercise, onClose }) => {
  const { logSession } = useContext(WorkoutContext);

  const exName = exercise?.name || 'Training Session';
  const exCategory = exercise?.category || 'General Fitness';
  const exTarget = exercise?.primaryMuscle || exercise?.targetMuscle || exercise?.target || 'Full Body';
  const isYoga = exCategory.toLowerCase().includes('yoga') || exercise?.type === 'yoga' || Boolean(exercise?.sanskritName);
  const isRoundTracking = exercise?.trackingMode === 'rounds';
  const isSessionTracking = exercise?.trackingMode === 'session' || isRoundTracking;

  const hasPrescription = !isSessionTracking && (Number.isFinite(exercise?.targetSets) || Number.isFinite(exercise?.targetReps));
  const targetSets = exercise?.targetSets || 1;
  const targetReps = exercise?.targetReps || 10;
  const repUnit = exercise?.targetUnit || (isYoga ? 'Breath Cycles' : 'Reps');
  const setUnit = isYoga ? 'Hold' : isRoundTracking ? 'Round' : 'Set';

  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [setsDone, setSetsDone] = useState(0);
  const [currentReps, setCurrentReps] = useState(0);
  const [totalReps, setTotalReps] = useState(0);
  const [resting, setResting] = useState(false);
  const [restLeft, setRestLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedLocally, setSavedLocally] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);
  const sessionIdRef = useRef(createClientUuid('ex'));

  useEffect(() => {
    if (!isActive || finished) return undefined;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isActive, finished]);

  useEffect(() => {
    if (!resting) return undefined;
    if (restLeft <= 0) {
      setResting(false);
      return undefined;
    }
    const interval = setInterval(() => setRestLeft((r) => r - 1), 1000);
    return () => clearInterval(interval);
  }, [resting, restLeft]);

  const finishSession = async (finalSets = setsDone || 1, finalReps = totalReps) => {
    if (saved || isSavingRef.current) return;
    isSavingRef.current = true;
    setIsActive(false);
    setResting(false);
    setFinished(true);
    setIsSaving(true);
    setSaveError('');
    try {
      const savedSession = await logSession({
        name: exName,
        category: exCategory,
        trainingCategory: exercise?.trainingCategory || (isYoga ? 'Yoga' : 'General Fitness'),
        sportName: exercise?.sportName || null,
        roleName: exercise?.roleName || null,
        type: exercise?.type || (isYoga ? 'yoga' : 'exercise'),
        durationSecs: seconds,
        sets: finalSets,
        reps: isYoga ? 0 : finalReps,
        date: formatLocalDate(),
        clientSessionId: sessionIdRef.current,
      });
      setSavedLocally(Boolean(savedSession?.pendingSync));
      setSaved(true);
    } catch (err) {
      setSaveError(getApiErrorMessage(err, 'Session could not be saved. Please try again.'));
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  const completeSet = () => {
    if (finished || isSavingRef.current || resting) return;
    if (!isYoga && !isSessionTracking && currentReps < 1) return;
    const reps = isYoga || isSessionTracking ? 0 : currentReps;
    const nextTotalReps = totalReps + reps;
    const nextSets = setsDone + 1;
    setTotalReps(nextTotalReps);
    setSetsDone(nextSets);
    setCurrentReps(0);

    if (nextSets >= targetSets) {
      finishSession(nextSets, nextTotalReps);
    } else {
      setResting(true);
      setRestLeft(exercise?.restSeconds || 45);
    }
  };

  const progressPct = Math.min(100, (setsDone / targetSets) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${exName} live tracker`}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="bg-[#111829] border border-white/15 w-full max-w-lg rounded-2xl max-h-[92vh] overflow-y-auto shadow-2xl text-slate-100">
        {finished ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-emerald-500/15 text-emerald-400 rounded-full flex items-center justify-center border border-emerald-400/30">
              <CheckCircle size={32} />
            </div>
            <h2 className="text-xl font-black text-white">
              {savedLocally ? 'Saved on Device' : saved ? 'Session Logged!' : 'Session Ready to Save'}
            </h2>
            <p className="text-xs text-slate-400">
              {savedLocally
                ? `${exName} is queued locally and will sync automatically when connected.`
                : saved
                  ? `${exName} has been recorded to your account history.`
                  : 'Click retry below to save this session to the backend.'}
            </p>
            {saveError && (
              <p role="alert" className="text-xs text-rose-200 bg-rose-500/15 border border-rose-400/30 rounded-xl p-2.5">
                {saveError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-[#0b1120] border border-white/10 rounded-xl p-3">
                <Timer size={16} className="text-indigo-400 mx-auto mb-1" />
                <div className="text-lg font-black text-white">{formatTimerClock(seconds)}</div>
                <div className="text-[11px] text-slate-400">Duration</div>
              </div>
              <div className="bg-[#0b1120] border border-white/10 rounded-xl p-3">
                <Activity size={16} className="text-emerald-400 mx-auto mb-1" />
                <div className="text-lg font-black text-white">{setsDone}</div>
                <div className="text-[11px] text-slate-400">{setUnit}s Completed</div>
              </div>
            </div>

            {saved ? (
              <button
                type="button"
                onClick={onClose}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white py-3 rounded-xl font-bold text-xs transition"
              >
                Done
              </button>
            ) : (
              <button
                type="button"
                onClick={() => finishSession(setsDone || 1, totalReps)}
                disabled={isSaving}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-3 rounded-xl font-bold text-xs transition"
              >
                {isSaving ? 'Saving…' : 'Retry Save'}
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex justify-between items-start p-5 border-b border-white/10 bg-[#0c1222]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-400 flex items-center gap-1">
                  {isYoga ? <Wind size={13} /> : <Dumbbell size={13} />}
                  {isYoga ? 'Yoga Hold Session' : 'Guided Live 3D Session'}
                </span>
                <h3 className="text-lg font-extrabold text-white mt-0.5">{exName}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Target: {exTarget} · {targetSets} {setUnit.toLowerCase()}
                  {targetSets > 1 ? 's' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close tracker"
                className="text-slate-400 hover:text-white bg-white/5 border border-white/15 p-1.5 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <PostureVisualizer3D activity={exercise} compact externalPlaying={isActive} />

              <div className="bg-[#0b1120] border border-white/10 rounded-2xl p-5 text-center">
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 inline-flex items-center gap-1.5">
                  <Timer size={13} className="text-cyan-400" />
                  {isYoga ? 'Hold Duration' : 'Elapsed Time'}
                </span>
                <div className="text-5xl font-black text-white font-mono my-2">
                  {formatTimerClock(seconds)}
                </div>
                <div className="inline-flex items-center gap-1.5 bg-white/5 px-3 py-1 rounded-full border border-white/10 text-xs text-slate-200 font-semibold">
                  <Activity size={13} className="text-emerald-400" />
                  <span>
                    {setsDone} / {targetSets} {setUnit}s
                  </span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1 font-semibold">
                  <span>Progress</span>
                  <span>
                    {setsDone} of {targetSets} {setUnit}s
                  </span>
                </div>
                <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-white/10">
                  <div
                    className="bg-gradient-to-r from-orange-500 to-emerald-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {resting && (
                <div className="bg-amber-500/15 border border-amber-400/30 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-200 text-xs font-semibold">
                    <Moon size={14} /> Rest interval — next {setUnit.toLowerCase()} in
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-black text-amber-300 font-mono">{formatTimerClock(restLeft)}</span>
                    <button
                      type="button"
                      onClick={() => setResting(false)}
                      className="text-[11px] px-2 py-1 rounded-lg bg-white/10 border border-amber-400/30 text-amber-200 font-bold"
                    >
                      Skip Rest
                    </button>
                  </div>
                </div>
              )}

              {!isYoga && !isSessionTracking && (
                <div className="bg-[#0b1120] border border-white/10 rounded-xl p-4 flex justify-between items-center gap-3">
                  <div>
                    <span className="text-xs text-slate-400 font-medium">{repUnit} (Current {setUnit})</span>
                    <div className="text-2xl font-black text-white">
                      {currentReps}
                      {hasPrescription && (
                        <span className="text-sm text-slate-500 font-medium"> / {targetReps}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Decrease reps"
                      onClick={() => setCurrentReps((r) => Math.max(0, r - 1))}
                      className="w-9 h-9 bg-white/5 border border-white/15 hover:bg-white/10 text-slate-200 rounded-lg font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      aria-label="Add 1 rep"
                      onClick={() => setCurrentReps((r) => r + 1)}
                      className="w-9 h-9 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold grid place-items-center"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentReps((r) => r + 5)}
                      className="px-2.5 h-9 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold"
                    >
                      +5
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsActive((v) => !v)}
                  className={`flex-1 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                    isActive
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {isActive ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Start Timer</>}
                </button>
                <button
                  type="button"
                  aria-label="Reset timer"
                  onClick={() => {
                    setIsActive(false);
                    setResting(false);
                    setRestLeft(0);
                    setSeconds(0);
                    setSetsDone(0);
                    setCurrentReps(0);
                    setTotalReps(0);
                  }}
                  className="px-3.5 py-3 bg-white/5 border border-white/15 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-bold"
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  type="button"
                  onClick={completeSet}
                  disabled={isSaving || resting || seconds < 1 || (!isYoga && !isSessionTracking && currentReps < 1)}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-45 text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <CheckCircle size={14} />
                  {isYoga ? 'Complete Hold' : `Complete ${setUnit}`}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ExerciseTracker;
