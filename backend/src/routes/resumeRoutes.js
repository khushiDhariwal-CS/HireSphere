import { Router } from 'express';
import {
  uploadResume,
  getMyResumes,
  setPrimaryResume,
  deleteResume,
  downloadResume,
} from '../controllers/resumeController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(authenticate);
router.get('/:id/download', authorizeRoles('candidate', 'recruiter'), downloadResume);
router.use(authorizeRoles('candidate'));

router.get('/', getMyResumes);
router.post('/upload', upload.single('resume'), uploadResume);
router.patch('/:id/primary', setPrimaryResume);
router.delete('/:id', deleteResume);

export default router;
