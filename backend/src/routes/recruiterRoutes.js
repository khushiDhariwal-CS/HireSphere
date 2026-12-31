import { Router } from 'express';
import {
  getRecruiterProfile,
  updateRecruiterProfile,
  getRecruiterDashboard,
} from '../controllers/recruiterController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { recruiterProfileSchema } from '../validators/profileValidator.js';

const router = Router();

router.use(authenticate, authorizeRoles('recruiter'));

router.get('/dashboard', getRecruiterDashboard);
router.get('/profile', getRecruiterProfile);
router.put('/profile', validate(recruiterProfileSchema), updateRecruiterProfile);

export default router;
