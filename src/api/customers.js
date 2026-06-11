import api from './axiosInstance';
export const registerCustomer = (data) => api.post('/customers/register', data);
export const lookupCustomer = (phone) => api.get('/customers/lookup', { params: { phone } });
