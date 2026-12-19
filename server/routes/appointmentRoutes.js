import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAvailableSlots,
  createAppointment,
  trackAppointment,
} from '../controllers/appointmentController.js';
import { validateRequest } from '../middleware/validate.js';
import { bookingLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/slots', getAvailableSlots);
router.get('/track/:bookingId', trackAppointment);

router.post(
  '/',
  bookingLimiter,
  [
    body('patientName')
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Patient name must be at least 2 characters.'),
    body('phone')
      .trim()
      .custom((value) => {
        const digits = value.replace(/\D/g, '');
        const clean = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
        if (!/^[6-9]\d{9}$/.test(clean)) {
          throw new Error('Enter a valid 10-digit Indian mobile number.');
        }
        return true;
      }),
    body('email').isEmail().withMessage('Enter a valid email address.'),
    body('treatment').isMongoId().withMessage('Please select a valid treatment.'),
    body('appointmentDate')
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Valid appointment date (YYYY-MM-DD) is required.'),
    body('appointmentTime').notEmpty().withMessage('Please choose an appointment time slot.'),
  ],
  validateRequest,
  createAppointment
);

export default router;
