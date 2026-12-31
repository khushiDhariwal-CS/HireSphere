import { RecruiterProfile } from '../models/RecruiterProfile.js';
import { User } from '../models/User.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getRecruiterProfile = asyncHandler(async (req, res) => {
  let profile = await RecruiterProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = await RecruiterProfile.create({
      user: req.user._id,
      companyName: `${req.user.name}'s Company`,
    });
  }
  res.status(200).json(new ApiResponse(200, { profile, user: req.user }, 'Recruiter profile fetched.'));
});

export const updateRecruiterProfile = asyncHandler(async (req, res) => {
  const { name, ...profileUpdates } = req.body;
  if (name) {
    await User.findByIdAndUpdate(req.user._id, { name });
  }

  let profile = await RecruiterProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = await RecruiterProfile.create({ user: req.user._id, ...profileUpdates });
  } else {
    Object.assign(profile, profileUpdates);
    await profile.save();
  }

  const updatedUser = await User.findById(req.user._id).select('-password');
  res.status(200).json(new ApiResponse(200, { profile, user: updatedUser }, 'Profile updated.'));
});

export const getRecruiterDashboard = asyncHandler(async (req, res) => {
  const recruiterId = req.user._id;

  const [
    activeJobsCount,
    totalJobsCount,
    totalApplicationsCount,
    shortlistedCount,
    scheduledInterviewsCount,
    recentApplications,
    pipelineBreakdown,
    jobsPerformance,
  ] = await Promise.all([
    Job.countDocuments({ recruiter: recruiterId, status: 'active' }),
    Job.countDocuments({ recruiter: recruiterId }),
    Application.countDocuments({ recruiter: recruiterId }),
    Application.countDocuments({ recruiter: recruiterId, status: { $in: ['shortlisted', 'interview', 'offered'] } }),
    Interview.countDocuments({ recruiter: recruiterId, status: 'scheduled' }),
    Application.find({ recruiter: recruiterId })
      .populate('candidate', 'name email avatarUrl')
      .populate('job', 'title')
      .sort({ createdAt: -1 })
      .limit(6),
    Application.aggregate([
      { $match: { recruiter: recruiterId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Job.find({ recruiter: recruiterId })
      .select('title status applicantsCount viewsCount createdAt')
      .sort({ applicantsCount: -1 })
      .limit(6),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      stats: {
        activeJobsCount,
        totalJobsCount,
        totalApplicationsCount,
        shortlistedCount,
        scheduledInterviewsCount,
      },
      recentApplications,
      pipelineBreakdown,
      jobsPerformance,
    }, 'Recruiter dashboard fetched.')
  );
});
