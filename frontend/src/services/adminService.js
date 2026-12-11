import api from './api';

export const adminService = {
  getStats: async () => {
    const { data } = await api.get('/admin/stats');
    return data.data;
  },
  getUsers: async () => {
    const { data } = await api.get('/admin/users');
    return data.data;
  },
  getScreens: async (theatreId) => {
    const params = theatreId ? { theatre: theatreId } : {};
    const { data } = await api.get('/screens', { params });
    return data.data;
  },
  createScreen: async (payload) => {
    const { data } = await api.post('/screens', payload);
    return data.data;
  },
  updateScreen: async (id, payload) => {
    const { data } = await api.put(`/screens/${id}`, payload);
    return data.data;
  },
  deleteScreen: async (id) => {
    const { data } = await api.delete(`/screens/${id}`);
    return data;
  },
};

