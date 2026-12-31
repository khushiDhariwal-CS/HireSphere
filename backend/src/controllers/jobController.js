import { escapeRegex } from '../utils/escapeRegex.js';
import { Job } from '../models/Job.js';
import { RecruiterProfile } from '../models/RecruiterProfile.js';
import { SavedJob } from '../models/SavedJob.js';
import { Application } from '../models/Application.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPublicJobs = asyncHandler(async (req, res) => {
  const {
    search = '',
    workMode,
    employmentType,
    experienceLevel,
    location,
    page = 1,
    limit = 12,
  } = req.query;

  // Auto-mark expired jobs
  await Job.updateMany(
    { status: 'active', expiresAt: { $lt: new Date() } },
    { status: 'expired' }
  );

  const filter = { status: 'active' };
  if (workMode && workMode !== 'all') filter.workMode = workMode;
  if (employmentType && employmentType !== 'all') filter.employmentType = employmentType;
  if (experienceLevel && experienceLevel !== 'all') filter.experienceLevel = experienceLevel;
  if (location) filter.location = { $regex: escapeRegex(location), $options: 'i' };
  if (search) {
    filter.$or = [
      { title: { $regex: escapeRegex(search), $options: 'i' } },
      { companyName: { $regex: escapeRegex(search), $options: 'i' } },
      { skillsRequired: { $elemMatch: { $regex: escapeRegex(search), $options: 'i' } } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .populate('recruiter', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Job.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      jobs,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    }, 'Jobs fetched.')
  );
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('recruiter', 'name')
    .populate('recruiterProfile', 'companyName companyWebsite industry companySize location aboutCompany');

  if (!job) throw new ApiError(404, 'Job not found.');
  const canManage = Boolean(req.user && (req.user.role === 'admin' || String(job.recruiter?._id) === String(req.user._id)));
  if ((job.status !== 'active' || job.expiresAt < new Date()) && !canManage) {
    throw new ApiError(404, 'Job not found.');
  }

  job.viewsCount += 1;
  await job.save();

  let isSaved = false;
  let hasApplied = false;

  if (req.user && req.user.role === 'candidate') {
    const [saved, app] = await Promise.all([
      SavedJob.findOne({ candidate: req.user._id, job: job._id }),
      Application.findOne({ candidate: req.user._id, job: job._id }),
    ]);
    isSaved = Boolean(saved);
    hasApplied = Boolean(app);
  }

  res.status(200).json(new ApiResponse(200, { job, isSaved, hasApplied }, 'Job fetched.'));
});

export const getRecruiterJobs = asyncHandler(async (req, res) => {
  await Job.updateMany(
    { recruiter: req.user._id, status: 'active', expiresAt: { $lt: new Date() } },
    { status: 'expired' }
  );

  const { status } = req.query;
  const filter = { recruiter: req.user._id };
  if (status && status !== 'all') filter.status = status;

  const jobs = await Job.find(filter).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { jobs }, 'Recruiter jobs fetched.'));
});

export const createJob = asyncHandler(async (req, res) => {
  const recruiterProfile = await RecruiterProfile.findOne({ user: req.user._id });
  const companyName = req.body.companyName || recruiterProfile?.companyName || `${req.user.name}'s Company`;

  const job = await Job.create({
    ...req.body,
    companyName,
    recruiter: req.user._id,
    recruiterProfile: recruiterProfile?._id,
    expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  res.status(201).json(new ApiResponse(201, { job }, 'Job posted successfully.'));
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, recruiter: req.user._id });
  if (!job) throw new ApiError(404, 'Job not found or unauthorized.');

  Object.assign(job, req.body);
  if (req.body.expiresAt) job.expiresAt = new Date(req.body.expiresAt);
  await job.save();

  res.status(200).json(new ApiResponse(200, { job }, 'Job updated successfully.'));
});

export const deleteJob = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin'
    ? { _id: req.params.id }
    : { _id: req.params.id, recruiter: req.user._id };

  const job = await Job.findOneAndDelete(filter);
  if (!job) throw new ApiError(404, 'Job not found or unauthorized.');

  await Application.deleteMany({ job: job._id });
  await SavedJob.deleteMany({ job: job._id });

  res.status(200).json(new ApiResponse(200, null, 'Job deleted successfully.'));
});
