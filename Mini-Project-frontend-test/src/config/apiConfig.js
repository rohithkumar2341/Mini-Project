export const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api';

export const HEALTH_URL = `${API_BASE_URL.replace(/\/+$/, '')}/health`;

export const TRAINING_CATEGORIES = [
  'Sports',
  'Yoga',
  'Gym Workouts',
  'Home Workouts',
  'General Fitness',
];

export const PROFILE_GOALS = [
  {
    title: 'Build Explosive Speed & Power',
    description: 'Enhance fast-twitch output, acceleration sprints, and explosive force.',
  },
  {
    title: 'Increase Mobility & Injury Prevention',
    description: 'Restore joint range, hamstring flexibility, and core stability.',
  },
  {
    title: 'Improve Aerobic Engine & Stamina',
    description: 'Build cardiovascular capacity to sustain performance over full sessions.',
  },
  {
    title: 'Build Strength & Movement Confidence',
    description: 'Develop foundational muscular control through structured progressions.',
  },
];

export const EXPERIENCE_LEVELS = [
  {
    title: 'Beginner',
    description: 'Master starting postures, controlled range of motion, and basic conditioning.',
  },
  {
    title: 'Intermediate',
    description: 'Build progressive volume, sport-specific coordination, and structured splits.',
  },
  {
    title: 'Advanced',
    description: 'Train with higher intensity, complex movements, and focused recovery.',
  },
];

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export const ACTIVITY_LEVEL_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary (little or no exercise)' },
  { value: 'light', label: 'Lightly active (1–3 days/week)' },
  { value: 'moderate', label: 'Moderately active (3–5 days/week)' },
  { value: 'very', label: 'Very active (6–7 days/week)' },
  { value: 'extra', label: 'Extra active (athlete / twice daily)' },
];

export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDurationSeconds(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (sec < 60) return `${sec}s`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (mins < 60) return rem ? `${mins}m ${rem}s` : `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins ? `${hrs}h ${remMins}m` : `${hrs}h`;
}

export function formatTimerClock(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function createClientUuid(prefix = 'kinetiq') {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback;
  if (err.code === 'ECONNABORTED') {
    return 'The request timed out. Please check your backend connection and try again.';
  }
  if (!err.response) {
    return `Unable to reach the backend API (${API_BASE_URL}). Verify the backend server is running.`;
  }
  const backendMessage = err.response?.data?.error || err.response?.data?.message;
  if (typeof backendMessage === 'string' && backendMessage.trim()) {
    return backendMessage.trim();
  }
  const status = err.response.status;
  if (status === 401) return 'Your session is invalid or expired. Please sign in again.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 404) return 'Requested resource was not found on the backend.';
  if (status >= 500) return 'Server error occurred while communicating with the backend.';
  return fallback;
}
