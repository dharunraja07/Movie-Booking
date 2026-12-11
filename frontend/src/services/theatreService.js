import api from './api';

export const theatreService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/theatres', { params });
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/theatres/${id}`);
    return data.data;
  },
  create: async (payload) => {
    const { data } = await api.post('/theatres', payload);
    return data.data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/theatres/${id}`, payload);
    return data.data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/theatres/${id}`);
    return data;
  },
};

