import api from './axiosInstance';
export const initiatePayment = (data) => api.post('/payments/initiate', data);
export const confirmPayment = (paymentId, transactionId) => api.post('/payments/confirm', { paymentId, transactionId });
export const confirmCounterPayment = (paymentId) => api.post('/payments/confirm-counter', { paymentId });
