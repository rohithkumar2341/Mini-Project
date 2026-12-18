import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from './AuthContext';
import { trackingService } from '../services/trackingService';
import { createClientUuid, formatLocalDate } from '../config/apiConfig';

export const WorkoutContext = createContext();

export const WorkoutProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const storageKey = user?.id ? `kinetiq_sessions_${user.id}` : null;
  const planStorageKey = user?.id ? `kinetiq_plans_${user.id}` : null;

  const [sessions, setSessions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [activePlan, setActivePlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState('');
  const [sessionsLoaded, setSessionsLoaded] = useState(false);
  const [sessionsOwnerId, setSessionsOwnerId] = useState(null);

  const sessionsRef = useRef([]);
  const syncInProgressRef = useRef(false);
  sessionsRef.current = sessions;

  const refreshWorkoutData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setSessionsError('');
    try {
      const [serverSessions, serverPlans] = await Promise.all([
        trackingService.getWorkoutSessions(),
        trackingService.getTrainingPlans().catch(() => []),
      ]);

      const cached = sessionsRef.current || [];
      const serverKeys = new Set(
        serverSessions.map((s) =>
          s.clientSessionId ? `client:${s.clientSessionId}` : `server:${s.id}`
        )
      );
      const pendingLocal = cached.filter(
        (s) => s.pendingSync && s.clientSessionId && !serverKeys.has(`client:${s.clientSessionId}`)
      );

      const merged = [...serverSessions, ...pendingLocal].sort((a, b) =>
        String(b.date || '').localeCompare(String(a.date || ''))
      );
      setSessions(merged);
      if (storageKey) {
        try { localStorage.setItem(storageKey, JSON.stringify(merged)); } catch {}
      }

      if (Array.isArray(serverPlans)) {
        const normalizedPlans = serverPlans.map((p) => ({ ...p, id: p.planKey }));
        setPlans(normalizedPlans);
        const active = normalizedPlans.find((p) => p.isActive) || null;
        setActivePlan(active);
        if (planStorageKey) {
          try { localStorage.setItem(planStorageKey, JSON.stringify(normalizedPlans)); } catch {}
        }
      }
    } catch {
      setSessionsError('Could not refresh workout records from server. Cached entries remain visible.');
    } finally {
      setLoading(false);
      setSessionsLoaded(true);
    }
  }, [user?.id, storageKey, planStorageKey]);

  useEffect(() => {
    let active = true;
    setSessionsLoaded(false);

    if (!user?.id) {
      setSessionsOwnerId(null);
      setSessions([]);
      setPlans([]);
      setActivePlan(null);
      setSessionsError('');
      setSessionsLoaded(true);
      return () => { active = false; };
    }

    setSessionsOwnerId(user.id);
    try {
      const cachedSessions = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(cachedSessions) && active) {
        setSessions(cachedSessions);
      }
    } catch {
      if (active) setSessions([]);
    }

    try {
      const cachedPlans = JSON.parse(localStorage.getItem(planStorageKey) || '[]');
      if (Array.isArray(cachedPlans) && active) {
        setPlans(cachedPlans);
        setActivePlan(cachedPlans.find((p) => p.isActive) || null);
      }
    } catch {
      // Ignore invalid cached plans
    }

    refreshWorkoutData();
    return () => { active = false; };
  }, [user?.id, storageKey, planStorageKey, refreshWorkoutData]);

  useEffect(() => {
    if (storageKey && sessionsLoaded) {
      try { localStorage.setItem(storageKey, JSON.stringify(sessions)); } catch {}
    }
  }, [sessions, storageKey, sessionsLoaded]);

  const logSession = async (sessionData) => {
    const clientSessionId = sessionData.clientSessionId || createClientUuid('session');
    const existing = sessionsRef.current.find((s) => s.clientSessionId === clientSessionId);
    if (existing) return existing;

    const cleanDate = sessionData.date || formatLocalDate();
    const payload = {
      name: String(sessionData.name || 'Training Session').trim().slice(0, 120),
      category: String(sessionData.category || 'Exercise').slice(0, 80),
      trainingCategory: sessionData.trainingCategory || 'General Fitness',
      sportName: sessionData.sportName || null,
      roleName: sessionData.roleName || null,
      type: String(sessionData.type || 'exercise').slice(0, 40),
      date: cleanDate,
      durationSecs: Math.max(0, Math.min(100000, Math.round(Number(sessionData.durationSecs) || 0))),
      sets: Math.max(0, Math.min(100000, Math.round(Number(sessionData.sets) || 0))),
      reps: Math.max(0, Math.min(100000, Math.round(Number(sessionData.reps) || 0))),
      clientSessionId,
    };

    const optimistic = { ...payload, id: clientSessionId };
    sessionsRef.current = [optimistic, ...sessionsRef.current];
    setSessions(sessionsRef.current);
    setLoading(true);

    try {
      const response = await trackingService.saveWorkoutSession(payload);
      const savedSession = response.session || optimistic;
      setSessions((prev) => {
        const updated = prev.map((item) =>
          item.clientSessionId === clientSessionId ? savedSession : item
        );
        sessionsRef.current = updated;
        return updated;
      });

      if (cleanDate === formatLocalDate() && sessionData.markTodayComplete !== false) {
        try {
          await trackingService.completeWorkout(cleanDate);
        } catch {
          // Streak update failure should not mask saved session history.
        }
      }
      return savedSession;
    } catch (error) {
      // Only queue offline if there is no HTTP response (network failure); surface validation errors!
      if (!error.response) {
        const pendingItem = { ...optimistic, pendingSync: true };
        setSessions((prev) => {
          const updated = prev.map((item) =>
            item.clientSessionId === clientSessionId ? pendingItem : item
          );
          sessionsRef.current = updated;
          return updated;
        });
        return pendingItem;
      }

      // Remove failed optimistic item on explicit 4xx/5xx error so UI doesn't lie.
      setSessions((prev) => {
        const reverted = prev.filter((item) => item.clientSessionId !== clientSessionId);
        sessionsRef.current = reverted;
        return reverted;
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Automatically sync offline-queued sessions when connectivity returns.
  useEffect(() => {
    if (!user?.id || sessionsOwnerId !== user.id || !sessions.some((s) => s.pendingSync)) {
      return undefined;
    }

    let cancelled = false;
    const syncPending = async () => {
      if (!navigator.onLine || syncInProgressRef.current) return;
      syncInProgressRef.current = true;
      try {
        const pending = sessionsRef.current.filter((s) => s.pendingSync);
        for (const item of pending) {
          try {
            const response = await trackingService.saveWorkoutSession({
              name: item.name,
              category: item.category,
              trainingCategory: item.trainingCategory,
              sportName: item.sportName,
              roleName: item.roleName,
              type: item.type,
              date: item.date,
              durationSecs: item.durationSecs,
              sets: item.sets,
              reps: item.reps,
              clientSessionId: item.clientSessionId,
            });
            if (cancelled) return;
            const saved = response.session;
            setSessions((curr) => {
              const updated = curr.map((entry) =>
                entry.clientSessionId === item.clientSessionId ? saved : entry
              );
              sessionsRef.current = updated;
              return updated;
            });
          } catch {
            break;
          }
        }
      } finally {
        syncInProgressRef.current = false;
      }
    };

    window.addEventListener('online', syncPending);
    if (navigator.onLine) syncPending();

    return () => {
      cancelled = true;
      window.removeEventListener('online', syncPending);
    };
  }, [user?.id, sessions, sessionsOwnerId]);

  const saveAndActivatePlan = async (planData, activate = true) => {
    const saved = await trackingService.saveTrainingPlan(planData, activate);
    const normalized = { ...saved, id: saved.planKey };
    setPlans((prev) => {
      const others = prev.filter((p) => p.planKey !== normalized.planKey);
      const next = [normalized, ...others].map((p) => ({
        ...p,
        isActive: activate ? p.planKey === normalized.planKey : p.isActive,
      }));
      if (planStorageKey) {
        try { localStorage.setItem(planStorageKey, JSON.stringify(next)); } catch {}
      }
      return next;
    });
    if (activate) setActivePlan(normalized);
    return normalized;
  };

  const activatePlan = async (planKey) => {
    await trackingService.activateTrainingPlan(planKey);
    setPlans((prev) => {
      const next = prev.map((p) => ({ ...p, isActive: p.planKey === planKey }));
      const selected = next.find((p) => p.planKey === planKey) || null;
      setActivePlan(selected);
      if (planStorageKey) {
        try { localStorage.setItem(planStorageKey, JSON.stringify(next)); } catch {}
      }
      return next;
    });
  };

  const getSessionsForDate = (dateStr) => sessions.filter((s) => s.date === dateStr);

  return (
    <WorkoutContext.Provider
      value={{
        sessions,
        plans,
        activePlan,
        loading,
        sessionsError,
        refreshWorkoutData,
        logSession,
        logDrillCompletion: logSession,
        getSessionsForDate,
        saveAndActivatePlan,
        activatePlan,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
};
