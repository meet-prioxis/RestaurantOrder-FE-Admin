import api from './axiosInstance';
export const getOrdersBySession = (sessionId) => api.get(`/orders/session/${sessionId}`);
export const updateOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });
export const getTableOrderHistory = (tableId, date) => api.get(`/orders/table/${tableId}/history`, { params: { date } });
export const placeOrder = (data) => api.post('/orders', data);
export const addItems = (data) => api.post('/orders/add-items', data);