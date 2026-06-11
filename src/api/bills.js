import api from './axiosInstance';
export const generateBill = (sessionId) => api.post(`/bills/generate/${sessionId}`);
export const getBillBySession = (sessionId) => api.get(`/bills/session/${sessionId}`);
