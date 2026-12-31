import { Router } from 'express';
import {
  scheduleInterview,
  getMyInterviews,
  updateInterviewStatus,
} from '../controllers/interviewController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { scheduleInterviewSchema, updateInterviewSchema } from '../validators/applicationValidator.js';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('candidate', 'recruiter'), getMyInterviews);
router.post('/', authorizeRoles('recruiter'), validate(scheduleInterviewSchema), scheduleInterview);
router.patch('/:id', authorizeRoles('recruiter'), validate(updateInterviewSchema), updateInterviewStatus);

export default router;
