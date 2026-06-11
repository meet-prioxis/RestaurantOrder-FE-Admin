import api from './axiosInstance';
export const getSalesSummary = (from, to) => api.get('/reports/sales', { params: { from, to } });
export const getTopItems = (date, topN = 10) => api.get('/reports/top-items', { params: { date, topN } });
export const getGSTSummary = (from, to) => api.get('/reports/gst', { params: { from, to } });
export const getTableUtilization = (from, to) => api.get('/reports/table-utilization', { params: { from, to } });
export const getDailySummary = () => {
  const today = new Date().toISOString().split('T')[0];
  return api.get('/reports/sales', { params: { from: `${today}T00:00:00`, to: `${today}T23:59:59` } });
};