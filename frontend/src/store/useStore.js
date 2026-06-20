import { create } from 'zustand';
import api from '../services/api';

const useStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token') || '',
  settings: null,
  cartCount: 0,

  login: async (type, params) => {
    const endpoint = type === 'wechat' ? '/auth/login/wechat' : '/auth/login/phone';
    const res = await api.post(endpoint, params);
    const { user, token } = res.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, token });
    return user;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: '' });
  },

  fetchSettings: async () => {
    try {
      const res = await api.get('/admin/settings');
      set({ settings: res.data.settings });
    } catch {}
  },

  fetchCartCount: async () => {
    try {
      const res = await api.get('/cart');
      const count = res.data.items.reduce((s, i) => s + i.quantity, 0);
      set({ cartCount: count });
    } catch {}
  },

  isAdmin: () => get().user?.role === 'admin',
  isAgent: () => get().user?.role === 'agent',
}));

export default useStore;
