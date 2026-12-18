import API from './api';

export const SIMPLE_WORKOUT_FOCUSES = [
  {
    id: 'CORE',
    title: 'Core Stability',
    subtitle: 'Anti-rotation, trunk bracing, and floor control drills.',
    accent: 'emerald',
  },
  {
    id: 'LEGS',
    title: 'Lower Body Power',
    subtitle: 'Squats, hinges, lunges, and silent-landing leg endurance.',
    accent: 'indigo',
  },
  {
    id: 'UPPER',
    title: 'Upper Body Strength',
    subtitle: 'Push-ups, rows, floor presses, and scapular control.',
    accent: 'sky',
  },
  {
    id: 'MOBILITY',
    title: 'Mobility & Recovery',
    subtitle: 'Spine flow, hip openers, deep squats, and box breathing.',
    accent: 'amber',
  },
];

export const simpleWorkoutService = {
  async getOverview() {
    const res = await API.get('/simpleworkout');
    return res.data;
  },

  async getLibrary(focus = '') {
    const path = focus
      ? `/simpleworkout/library/${encodeURIComponent(focus)}`
      : '/simpleworkout/library';
    const res = await API.get(path);
    return res.data;
  },

  async startSession(focus) {
    const res = await API.post('/simpleworkout/sessions', { focus });
    return res.data;
  },

  async getSessions(params = {}) {
    const res = await API.get('/simpleworkout/sessions', { params });
    return res.data;
  },

  async getSessionDetail(sessionId) {
    const res = await API.get(`/simpleworkout/sessions/${encodeURIComponent(sessionId)}`);
    return res.data;
  },

  async updateSet(sessionId, payload) {
    const res = await API.put(
      `/simpleworkout/sessions/${encodeURIComponent(sessionId)}/sets`,
      payload
    );
    return res.data;
  },

  async finishSession(sessionId, notes = '') {
    const res = await API.patch(
      `/simpleworkout/sessions/${encodeURIComponent(sessionId)}/finish`,
      notes ? { notes } : {}
    );
    return res.data;
  },

  async logBackpack(payload) {
    const res = await API.post('/simpleworkout/progress/backpack', payload);
    return res.data;
  },

  async getBackpackProgress() {
    const res = await API.get('/simpleworkout/progress/backpack');
    return res.data;
  },

  async getVolumeProgress() {
    const res = await API.get('/simpleworkout/progress/volume');
    return res.data;
  },

  async getStreak() {
    const res = await API.get('/simpleworkout/progress/streak');
    return res.data;
  },

  async getSettings() {
    const res = await API.get('/simpleworkout/settings');
    return res.data.settings;
  },

  async updateSettings(payload) {
    const res = await API.patch('/simpleworkout/settings', payload);
    return res.data.settings;
  },
};
