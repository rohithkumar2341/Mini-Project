import API from './api';

export const userDetailsService = {
  async getUserDetails() {
    const res = await API.get('/user-details');
    return res.data;
  },

  async saveUserDetails(details) {
    const res = await API.put('/user-details', details);
    return res.data;
  },
};
