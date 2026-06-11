import api from './axiosInstance';
export const getTables = () => api.get('/tables/status');
export const getTableById = (id) => api.get(`/tables/${id}/status`);
export const getTableByNumber = (tableNumber) => api.get(`/tables/by-number/${tableNumber}`);