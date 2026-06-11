import api from './axiosInstance';
export const getChatHistory = (sessionId) => api.get(`/chatbot/history/${sessionId}`);
export const sendManagerMessage = (message) => api.post('/chatbot/manager', { message });