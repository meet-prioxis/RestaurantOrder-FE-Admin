import api from './axiosInstance';
export const getCategories = () => api.get('/menu/categories');
export const getItemsByCategory = (categoryId) => api.get(`/menu/items?categoryId=${categoryId}`);
export const searchItems = (query) => api.get(`/menu/search?q=${query}`);
export const updateItemAvailability = (itemId, isAvailable) => api.patch(`/menu/items/${itemId}/availability`, { isAvailable });
