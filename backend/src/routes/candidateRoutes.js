import { Router } from 'express';
import {
  getCandidateProfile,
  updateCandidateProfile,
  getCandidateDashboardStats,
  getSavedJobs,
  toggleSaveJob,
} from '../controllers/candidateController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { candidateProfileSchema } from '../validators/profileValidator.js';

const router = Router();

router.use(authenticate, authorizeRoles('candidate'));

router.get('/dashboard', getCandidateDashboardStats);
router.get('/profile', getCandidateProfile);
router.put('/profile', validate(candidateProfileSchema), updateCandidateProfile);
router.get('/saved-jobs', getSavedJobs);
router.post('/saved-jobs/:jobId', toggleSaveJob);

export default router;
