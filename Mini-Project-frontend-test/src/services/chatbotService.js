import API from './api';

export const chatbotService = {
  async getStarter() {
    const res = await API.get('/chatbot/starter');
    return res.data;
  },

  async getHistory(limit = 50) {
    const res = await API.get('/chatbot/history', { params: { limit } });
    return res.data.messages || [];
  },

  async sendMessage(message) {
    const res = await API.post('/chatbot/message', { message });
    return res.data;
  },

  async clearHistory() {
    const res = await API.delete('/chatbot/history');
    return res.data;
  },
};
