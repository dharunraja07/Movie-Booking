import api from './api';

export const bookingService = {
  create: async (payload) => {
    const { data } = await api.post('/bookings', payload);
    return data.data;
  },
  getMyBookings: async () => {
    const { data } = await api.get('/bookings/my-bookings');
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/bookings/${id}`);
    return data.data;
  },
  cancel: async (id) => {
    const { data } = await api.put(`/bookings/${id}/cancel`);
    return data.data;
  },
  getAll: async () => {
    const { data } = await api.get('/bookings');
    return data.data;
  },
};

