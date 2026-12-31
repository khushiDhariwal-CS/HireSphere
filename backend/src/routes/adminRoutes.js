import { Router } from 'express';
import {
  getAdminOverview,
  getAllUsers,
  toggleUserSuspension,
  deleteUser,
  getAllJobsAdmin,
  updateJobStatusAdmin,
  getReports,
  createReport,
  resolveReport,
} from '../controllers/adminController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

import { validate } from '../middleware/validateMiddleware.js';
import { usersQuery, jobsQuery, reportsQuery, suspendUserSchema, jobStatusSchema, reportSchema, resolveReportSchema } from '../validators/adminValidator.js';
const router = Router();

router.use(authenticate);

// Any authenticated user can submit a report
router.post('/reports', validate(reportSchema), createReport);

// Admin-only routes
router.use(authorizeRoles('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', validate(usersQuery, 'query'), getAllUsers);
router.patch('/users/:id/suspend', validate(suspendUserSchema), toggleUserSuspension);
router.delete('/users/:id', deleteUser);
router.get('/jobs', validate(jobsQuery, 'query'), getAllJobsAdmin);
router.patch('/jobs/:id', validate(jobStatusSchema), updateJobStatusAdmin);
router.get('/reports', validate(reportsQuery, 'query'), getReports);
router.patch('/reports/:id', validate(resolveReportSchema), resolveReport);

export default router;
