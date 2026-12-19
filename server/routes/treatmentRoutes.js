import { Router } from 'express';
import { getTreatments, getTreatmentBySlug } from '../controllers/treatmentController.js';

const router = Router();

router.get('/', getTreatments);
router.get('/:slug', getTreatmentBySlug);

export default router;
