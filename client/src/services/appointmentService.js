import { api } from './api';
import { CLINIC_SLOTS, FALLBACK_DOCTORS, FALLBACK_TREATMENTS } from '../data/fallbackCatalog';
import { getTodayISTString } from '../utils/formatters';

const isNetworkDown = (err) => !err?.status;
const LOCAL_BOOKINGS_KEY = 'smilix_local_bookings_v1';

const getLocalBookings = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_BOOKINGS_KEY) || '[]');
  } catch {
    return [];
  }
};

export const appointmentService = {
  getSlots: async (date, doctor) => {
    try {
      return await api.get('/appointments/slots', {
        params: { date, ...(doctor && doctor !== 'any' ? { doctor } : {}) },
      });
    } catch (err) {
      if (!isNetworkDown(err)) throw err;
      if (date < getTodayISTString()) {
        return {
          success: true,
          date,
          isPastDate: true,
          allSlots: CLINIC_SLOTS,
          bookedSlots: CLINIC_SLOTS,
          availableSlots: [],
        };
      }
      const existing = getLocalBookings().filter(
        (b) =>
          b.appointmentDate === date &&
          b.status !== 'Cancelled' &&
          (!doctor || doctor === 'any' || (b.doctor?._id || b.doctor) === doctor)
      );
      const bookedSlots = existing.map((b) => b.appointmentTime);
      return {
        success: true,
        date,
        isPastDate: false,
        allSlots: CLINIC_SLOTS,
        bookedSlots,
        availableSlots: CLINIC_SLOTS.filter((s) => !bookedSlots.includes(s)),
      };
    }
  },

  create: async (payload) => {
    try {
      return await api.post('/appointments', payload);
    } catch (err) {
      if (!isNetworkDown(err)) throw err;
      const list = getLocalBookings();
      const treatmentDoc = FALLBACK_TREATMENTS.find((t) => t._id === payload.treatment);
      const doctorDoc = payload.doctor
        ? FALLBACK_DOCTORS.find((d) => d._id === payload.doctor) || null
        : null;
      const year = new Date().getFullYear();
      const bookingId = `SMX-${year}-${String(list.length + 101).padStart(5, '0')}`;
      const created = {
        _id: `local-${Date.now()}`,
        bookingId,
        ...payload,
        treatment: treatmentDoc || { _id: payload.treatment, title: 'Dental Consultation' },
        doctor: doctorDoc,
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify([created, ...list]));
      return { success: true, message: 'Appointment reserved!', data: created };
    }
  },

  track: async (bookingId) => {
    try {
      return await api.get(`/appointments/track/${encodeURIComponent(bookingId)}`);
    } catch (err) {
      if (!isNetworkDown(err)) throw err;
      const cleanId = bookingId.trim().toUpperCase();
      const found = getLocalBookings().find((b) => b.bookingId === cleanId);
      if (!found) throw new Error(`No appointment found with Booking ID "${cleanId}".`);
      return { success: true, data: found };
    }
  },

  // Admin endpoints
  getAdminList: (params = {}) => api.get('/admin/appointments', { params }),
  getAdminById: (id) => api.get(`/admin/appointments/${id}`),
  updateStatus: (id, status, note = '') =>
    api.patch(`/admin/appointments/${id}/status`, { status, note }),
  update: (id, payload) => api.put(`/admin/appointments/${id}`, payload),
  remove: (id) => api.delete(`/admin/appointments/${id}`),
  getStats: () => api.get('/admin/stats'),
};
