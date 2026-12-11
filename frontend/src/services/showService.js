import api from './api';

export const showService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/shows', { params });
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/shows/${id}`);
    return data.data;
  },
  getSeats: async (showId) => {
    const { data } = await api.get(`/shows/${showId}/seats`);
    return data.data;
  },
  create: async (payload) => {
    const { data } = await api.post('/shows', payload);
    return data.data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/shows/${id}`, payload);
    return data.data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/shows/${id}`);
    return data;
  },
};

