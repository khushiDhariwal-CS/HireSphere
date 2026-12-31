import { escapeRegex } from '../utils/escapeRegex.js';
import { disconnectUserSockets } from '../config/socket.js';
import { User } from '../models/User.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { Report } from '../models/Report.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';

export const getAdminOverview = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    candidatesCount,
    recruitersCount,
    suspendedCount,
    totalJobs,
    activeJobs,
    totalApplications,
    totalInterviews,
    openReportsCount,
    recentUsers,
    jobsByStatus,
    applicationsByStatus,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'candidate' }),
    User.countDocuments({ role: 'recruiter' }),
    User.countDocuments({ isSuspended: true }),
    Job.countDocuments(),
    Job.countDocuments({ status: 'active' }),
    Application.countDocuments(),
    Interview.countDocuments(),
    Report.countDocuments({ status: { $in: ['open', 'investigating'] } }),
    User.find().select('-password').sort({ createdAt: -1 }).limit(8),
    Job.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      stats: {
        totalUsers,
        candidatesCount,
        recruitersCount,
        suspendedCount,
        totalJobs,
        activeJobs,
        totalApplications,
        totalInterviews,
        openReportsCount,
      },
      recentUsers,
      jobsByStatus,
      applicationsByStatus,
    }, 'Admin overview fetched.')
  );
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { role, status, search = '' } = req.query;
  const filter = {};
  if (role && role !== 'all') filter.role = role;
  if (status === 'suspended') filter.isSuspended = true;
  if (status === 'active') filter.isSuspended = false;
  if (search) {
    filter.$or = [
      { name: { $regex: escapeRegex(search), $options: 'i' } },
      { email: { $regex: escapeRegex(search), $options: 'i' } },
    ];
  }

  const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { users }, 'Users fetched.'));
});

export const toggleUserSuspension = asyncHandler(async (req, res) => {
  const { isSuspended, suspensionReason = '' } = req.body;
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw new ApiError(404, 'User not found.');
  if (user.role === 'admin') throw new ApiError(400, 'Cannot suspend an admin account.');

  user.isSuspended = isSuspended;
  user.suspensionReason = user.isSuspended ? suspensionReason : '';
  if (user.isSuspended) user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();
  if (user.isSuspended) disconnectUserSockets(user._id);

  await createNotification({
    recipient: user._id,
    type: 'account_status',
    title: user.isSuspended ? 'Account Suspended' : 'Account Reinstated',
    message: user.isSuspended
      ? `Your account was suspended. Reason: ${suspensionReason || 'Policy violation'}`
      : 'Your account has been reinstated by an administrator.',
  });

  res.status(200).json(
    new ApiResponse(200, { user }, `User ${user.isSuspended ? 'suspended' : 'reinstated'}.`)
  );
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (user.role === 'admin') throw new ApiError(400, 'Cannot delete an admin account.');

  await user.deleteOne();
  res.status(200).json(new ApiResponse(200, null, 'User deleted.'));
});

export const getAllJobsAdmin = asyncHandler(async (req, res) => {
  const { status, search = '' } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (search) {
    filter.$or = [
      { title: { $regex: escapeRegex(search), $options: 'i' } },
      { companyName: { $regex: escapeRegex(search), $options: 'i' } },
    ];
  }

  const jobs = await Job.find(filter)
    .populate('recruiter', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, { jobs }, 'Admin jobs fetched.'));
});

export const updateJobStatusAdmin = asyncHandler(async (req, res) => {
  const { status, isFlagged } = req.body;
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found.');

  if (status) job.status = status;
  if (isFlagged !== undefined) job.isFlagged = isFlagged;
  await job.save();

  res.status(200).json(new ApiResponse(200, { job }, 'Job updated.'));
});

export const getReports = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;

  const reports = await Report.find(filter)
    .populate('reporter', 'name email role')
    .populate('resolvedBy', 'name')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, { reports }, 'Reports fetched.'));
});

export const createReport = asyncHandler(async (req, res) => {
  const { targetType, targetId, reason, details } = req.body;
  const report = await Report.create({
    reporter: req.user._id,
    targetType,
    targetId,
    reason,
    details,
  });

  res.status(201).json(new ApiResponse(201, { report }, 'Report submitted.'));
});

export const resolveReport = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) throw new ApiError(404, 'Report not found.');

  report.status = status || 'resolved';
  if (adminNote !== undefined) report.adminNote = adminNote;
  report.resolvedBy = req.user._id;
  await report.save();

  res.status(200).json(new ApiResponse(200, { report }, 'Report updated.'));
});
