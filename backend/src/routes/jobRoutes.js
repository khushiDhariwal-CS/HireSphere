import { Router } from 'express';
import {
  getPublicJobs,
  getJobById,
  getRecruiterJobs,
  createJob,
  updateJob,
  deleteJob,
} from '../controllers/jobController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createJobSchema, updateJobSchema, publicJobQuerySchema, recruiterJobQuerySchema } from '../validators/jobValidator.js';

const router = Router();

router.get('/', validate(publicJobQuerySchema, 'query'), getPublicJobs);
router.get('/recruiter/mine', authenticate, authorizeRoles('recruiter'), validate(recruiterJobQuerySchema, 'query'), getRecruiterJobs);
router.get('/:id', optionalAuthenticate, getJobById);

router.post('/', authenticate, authorizeRoles('recruiter'), validate(createJobSchema), createJob);
router.put('/:id', authenticate, authorizeRoles('recruiter'), validate(updateJobSchema), updateJob);
router.delete('/:id', authenticate, authorizeRoles('recruiter', 'admin'), deleteJob);

export default router;
