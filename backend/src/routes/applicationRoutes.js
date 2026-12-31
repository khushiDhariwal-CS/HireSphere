import { Router } from 'express';
import {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getRecruiterApplications,
  updateApplicationStatus,
  reEvaluateApplicationWithAI,
} from '../controllers/applicationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  applyJobSchema,
  updateApplicationStatusSchema,
  recruiterApplicationsQuery,
} from '../validators/applicationValidator.js';

const router = Router();

router.use(authenticate);

// Candidate routes
router.post('/', authorizeRoles('candidate'), validate(applyJobSchema), applyToJob);
router.get('/mine', authorizeRoles('candidate'), getMyApplications);
router.patch('/:id/withdraw', authorizeRoles('candidate'), withdrawApplication);

// Recruiter routes
router.get('/recruiter', authorizeRoles('recruiter'), validate(recruiterApplicationsQuery, 'query'), getRecruiterApplications);
router.patch(
  '/:id/status',
  authorizeRoles('recruiter'),
  validate(updateApplicationStatusSchema),
  updateApplicationStatus
);
router.post('/:id/ai-evaluate', authorizeRoles('recruiter'), reEvaluateApplicationWithAI);

export default router;
