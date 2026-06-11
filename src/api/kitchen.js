import api from './axiosInstance';
export const getKitchenQueue = () => api.get('/kitchen/queue');
export const updateItemStatus = (queueId, status) => api.patch(`/kitchen/queue/${queueId}/status`, { status });