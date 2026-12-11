import api from './api';

export const movieService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/movies', { params });
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/movies/${id}`);
    return data.data;
  },
  create: async (payload) => {
    const { data } = await api.post('/movies', payload);
    return data.data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/movies/${id}`, payload);
    return data.data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/movies/${id}`);
    return data;
  },
};

