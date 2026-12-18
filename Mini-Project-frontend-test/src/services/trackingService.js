import API from './api';

export const trackingService = {
  async getDashboardMetrics(date) {
    const res = await API.get('/stats', { params: date ? { date } : {} });
    return res.data;
  },

  async getLeaderboard() {
    const res = await API.get('/leaderboard');
    return res.data.standings || [];
  },

  async getDailySteps(date) {
    const res = await API.get('/logs', { params: { date } });
    return res.data;
  },

  async getStepHistory(fromDate, toDate) {
    const res = await API.get('/logs/history', { params: { fromDate, toDate } });
    return res.data.history || [];
  },

  async logActivity({ steps = 0, distance = 0, duration = 0, date, clientRequestId }) {
    const payload = { steps, distance, duration, date };
    if (clientRequestId) payload.clientRequestId = clientRequestId;
    const res = await API.post('/logs', payload);
    return res.data;
  },

  async getWorkoutSessions() {
    const res = await API.get('/workout-sessions');
    return res.data.sessions || [];
  },

  async saveWorkoutSession(session) {
    const res = await API.post('/workout-sessions', session);
    return res.data;
  },

  async getTrainingPlans() {
    const res = await API.get('/training-plans');
    return res.data.plans || [];
  },

  async saveTrainingPlan(plan, activate = true) {
    const payload = {
      planKey: String(plan.planKey || plan.id),
      title: plan.title,
      sport: plan.sport,
      duration: plan.duration,
      sessionsPerWeek: plan.sessionsPerWeek,
      level: plan.level,
      focus: plan.focus,
      drills: plan.drills || [],
      activate,
    };
    const res = await API.post('/training-plans', payload);
    return res.data.plan;
  },

  async activateTrainingPlan(planKey) {
    const res = await API.put(`/training-plans/${encodeURIComponent(planKey)}/activate`);
    return res.data;
  },

  async completeWorkout(date) {
    const timezoneOffsetMinutes = new Date().getTimezoneOffset();
    const res = await API.post('/complete-workout', { date, timezoneOffsetMinutes });
    return res.data;
  },
};
