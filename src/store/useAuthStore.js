import { create } from 'zustand';
import { login as loginApi, getProfile } from '../api/auth';

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),

  login: async (email, password) => {
    const res = await loginApi({ email, password });
    const { token, expiresAt, userId, fullName, role } = res.data;
    localStorage.setItem('token', token);
    set({ token, user: { id: userId, fullName, role, email }, isAuthenticated: true });
  },

  loadUser: async () => {
    try {
      const res = await getProfile();
      set({ user: res.data, isAuthenticated: true });
    } catch {
      set({ user: null, isAuthenticated: false, token: null });
      localStorage.removeItem('token');
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));

export default useAuthStore;