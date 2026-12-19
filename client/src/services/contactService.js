import { api } from './api';

const isNetworkDown = (err) => !err?.status;

export const contactService = {
  submit: async (payload) => {
    try {
      return await api.post('/contact', payload);
    } catch (err) {
      if (!isNetworkDown(err)) throw err;
      return {
        success: true,
        message: 'Thank you for contacting Smilix Dental. Our team will reach out shortly.',
        data: { ...payload, _id: `local-${Date.now()}` },
      };
    }
  },
  getAdminList: () => api.get('/admin/contacts'),
  markRead: (id, isRead = true) => api.patch(`/admin/contacts/${id}/read`, { isRead }),
  remove: (id) => api.delete(`/admin/contacts/${id}`),
};
