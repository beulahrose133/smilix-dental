import { api } from './api';
import { FALLBACK_TREATMENTS } from '../data/fallbackCatalog';

const isNetworkDown = (err) => !err?.status;

export const treatmentService = {
  getAll: async (params = {}) => {
    try {
      return await api.get('/treatments', { params });
    } catch (err) {
      if (!isNetworkDown(err)) throw err;
      let rows = [...FALLBACK_TREATMENTS];
      if (params.featured) rows = rows.filter((t) => t.isFeatured);
      if (params.category && params.category !== 'All') {
        rows = rows.filter((t) => t.category === params.category);
      }
      return { success: true, count: rows.length, data: rows };
    }
  },
  getBySlug: async (slug) => {
    try {
      return await api.get(`/treatments/${slug}`);
    } catch (err) {
      if (!isNetworkDown(err)) throw err;
      const found = FALLBACK_TREATMENTS.find((t) => t.slug === slug);
      if (!found) throw new Error('Treatment not found.');
      return { success: true, data: found };
    }
  },
  create: (payload) => api.post('/admin/treatments', payload),
  update: (id, payload) => api.put(`/admin/treatments/${id}`, payload),
  remove: (id) => api.delete(`/admin/treatments/${id}`),
};
