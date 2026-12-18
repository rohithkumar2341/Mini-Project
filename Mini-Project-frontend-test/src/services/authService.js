import API from './api';

export const authService = {
  async checkHealth() {
    const res = await API.get('/health');
    return res.data;
  },

  async register(userData) {
    const res = await API.post('/auth/register', userData);
    return res.data;
  },

  async login(credentials) {
    const res = await API.post('/auth/login', credentials);
    if (res.data.token) {
      localStorage.setItem('kinetiq_token', res.data.token);
      localStorage.setItem('kinetiq_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  async getMe() {
    const res = await API.get('/auth/me');
    if (res.data.user) {
      localStorage.setItem('kinetiq_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  async getProfile() {
    const res = await API.get('/profile');
    if (res.data.user) {
      localStorage.setItem('kinetiq_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  async updateProfile(profileData) {
    const res = await API.put('/profile', profileData);
    if (res.data.user) {
      localStorage.setItem('kinetiq_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  clearSession() {
    localStorage.removeItem('kinetiq_token');
    localStorage.removeItem('kinetiq_user');
  },

  async logout() {
    try {
      await API.post('/auth/logout');
    } finally {
      this.clearSession();
    }
  },
};
