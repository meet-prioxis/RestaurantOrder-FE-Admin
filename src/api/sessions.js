import api from './axiosInstance';
export const startSession = (data) => api.post('/sessions/start', data);
export const getActiveSession = (tableId) => api.get(`/sessions/table/${tableId}/active`);
export const getSession = (id) => api.get(`/sessions/${id}`);
export const requestBill = (id) => api.post(`/sessions/${id}/request-bill`);