import { api } from './api';
import { FALLBACK_DOCTORS } from '../data/fallbackCatalog';

const isNetworkDown = (err) => !err?.status;

export const doctorService = {
  getAll: async (params = {}) => {
    try {
      return await api.get('/doctors', { params });
    } catch (err) {
      if (!isNetworkDown(err)) throw err;
      return { success: true, count: FALLBACK_DOCTORS.length, data: FALLBACK_DOCTORS };
    }
  },
  getById: async (id) => {
    try {
      return await api.get(`/doctors/${id}`);
    } catch (err) {
      if (!isNetworkDown(err)) throw err;
      const found = FALLBACK_DOCTORS.find((d) => d._id === id);
      if (!found) throw new Error('Doctor not found.');
      return { success: true, data: found };
    }
  },
  create: (payload) => api.post('/admin/doctors', payload),
  update: (id, payload) => api.put(`/admin/doctors/${id}`, payload),
  remove: (id) => api.delete(`/admin/doctors/${id}`),
};
