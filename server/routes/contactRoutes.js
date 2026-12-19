import { Router } from 'express';
import { body } from 'express-validator';
import { createContact } from '../controllers/contactController.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('phone').trim().isLength({ min: 10, max: 15 }).withMessage('Valid phone number is required.'),
    body('subject').trim().isLength({ min: 2, max: 120 }).withMessage('Subject is required.'),
    body('message').trim().isLength({ min: 5, max: 1500 }).withMessage('Message must be at least 5 characters.'),
  ],
  validateRequest,
  createContact
);

export default router;
