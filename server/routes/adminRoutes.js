import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  getAdminAppointments,
  getAdminAppointmentById,
  updateAppointmentStatus,
  updateAppointment,
  deleteAppointment,
  getAdminStats,
} from '../controllers/appointmentController.js';
import {
  getContacts,
  markContactRead,
  deleteContact,
} from '../controllers/contactController.js';
import {
  getTreatments,
  createTreatment,
  updateTreatment,
  deleteTreatment,
} from '../controllers/treatmentController.js';
import {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} from '../controllers/doctorController.js';

const router = Router();

// All routes under /api/admin require JWT auth
router.use(protect);

// Overview analytics
router.get('/stats', getAdminStats);

// Appointments management
router.get('/appointments', getAdminAppointments);
router.get('/appointments/:id', getAdminAppointmentById);
router.patch(
  '/appointments/:id/status',
  [body('status').isIn(['Pending', 'Confirmed', 'Completed', 'Cancelled']).withMessage('Invalid status.')],
  validateRequest,
  updateAppointmentStatus
);
router.put('/appointments/:id', updateAppointment);
router.delete('/appointments/:id', deleteAppointment);

// Contacts inbox
router.get('/contacts', getContacts);
router.patch('/contacts/:id/read', markContactRead);
router.delete('/contacts/:id', deleteContact);

// Treatments CRUD
router.get('/treatments', getTreatments);
router.post('/treatments', createTreatment);
router.put('/treatments/:id', updateTreatment);
router.delete('/treatments/:id', deleteTreatment);

// Doctors CRUD
router.get('/doctors', getDoctors);
router.post('/doctors', createDoctor);
router.put('/doctors/:id', updateDoctor);
router.delete('/doctors/:id', deleteDoctor);

export default router;
