import { CandidateProfile } from '../models/CandidateProfile.js';
import { User } from '../models/User.js';
import { Application } from '../models/Application.js';
import { SavedJob } from '../models/SavedJob.js';
import { Resume } from '../models/Resume.js';
import { Interview } from '../models/Interview.js';
import { Job } from '../models/Job.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const computeCompleteness = (user, profile, resumeCount) => {
  let score = 15; // account created
  if (profile.headline) score += 10;
  if (profile.bio) score += 10;
  if (profile.location) score += 10;
  if (profile.skills?.length >= 3) score += 15;
  if (profile.experience?.length >= 1) score += 15;
  if (profile.education?.length >= 1) score += 10;
  if (resumeCount >= 1) score += 15;
  return Math.min(100, score);
};

export const getCandidateProfile = asyncHandler(async (req, res) => {
  let profile = await CandidateProfile.findOne({ user: req.user._id }).populate('primaryResume');
  if (!profile) {
    profile = await CandidateProfile.create({ user: req.user._id });
  }

  res.status(200).json(new ApiResponse(200, { profile, user: req.user }, 'Profile fetched.'));
});

export const updateCandidateProfile = asyncHandler(async (req, res) => {
  const { name, ...profileUpdates } = req.body;

  if (name) {
    await User.findByIdAndUpdate(req.user._id, { name });
  }

  let profile = await CandidateProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = await CandidateProfile.create({ user: req.user._id, ...profileUpdates });
  } else {
    Object.assign(profile, profileUpdates);
  }

  const resumeCount = await Resume.countDocuments({ candidate: req.user._id });
  profile.profileCompleteness = computeCompleteness(req.user, profile, resumeCount);
  await profile.save();

  const updatedUser = await User.findById(req.user._id).select('-password');
  res.status(200).json(
    new ApiResponse(200, { profile, user: updatedUser }, 'Profile updated successfully.')
  );
});

export const getCandidateDashboardStats = asyncHandler(async (req, res) => {
  const candidateId = req.user._id;

  const [
    profile,
    applicationsCount,
    shortlistedCount,
    interviewsCount,
    savedJobsCount,
    resumesCount,
    recentApplications,
    upcomingInterviews,
  ] = await Promise.all([
    CandidateProfile.findOne({ user: candidateId }),
    Application.countDocuments({ candidate: candidateId }),
    Application.countDocuments({ candidate: candidateId, status: { $in: ['shortlisted', 'interview', 'offered'] } }),
    Interview.countDocuments({ candidate: candidateId, status: 'scheduled' }),
    SavedJob.countDocuments({ candidate: candidateId }),
    Resume.countDocuments({ candidate: candidateId }),
    Application.find({ candidate: candidateId })
      .populate('job', 'title companyName location workMode salaryRange status')
      .sort({ createdAt: -1 })
      .limit(5),
    Interview.find({ candidate: candidateId, status: 'scheduled', scheduledAt: { $gte: new Date() } })
      .populate('job', 'title companyName')
      .sort({ scheduledAt: 1 })
      .limit(4),
  ]);

  // AI-assisted job recommendations based on candidate skills
  const candidateSkills = (profile?.skills || []).map((s) => s.toLowerCase());
  const activeJobs = await Job.find({ status: 'active' }).sort({ createdAt: -1 }).limit(30).lean();

  const recommendedJobs = activeJobs
    .map((job) => {
      const reqSkills = (job.skillsRequired || []).map((s) => s.toLowerCase());
      const matches = reqSkills.filter((s) => candidateSkills.includes(s));
      const matchScore = reqSkills.length > 0
        ? Math.round(Math.min(98, Math.max(40, (matches.length / reqSkills.length) * 80 + 18)))
        : 65;
      return { ...job, matchScore, matchedSkills: matches };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 6);

  res.status(200).json(
    new ApiResponse(200, {
      stats: {
        applicationsCount,
        shortlistedCount,
        interviewsCount,
        savedJobsCount,
        resumesCount,
        profileCompleteness: profile?.profileCompleteness || 20,
      },
      recentApplications,
      upcomingInterviews,
      recommendedJobs,
    }, 'Candidate dashboard stats fetched.')
  );
});

export const getSavedJobs = asyncHandler(async (req, res) => {
  const saved = await SavedJob.find({ candidate: req.user._id })
    .populate({
      path: 'job',
      populate: { path: 'recruiter', select: 'name email' },
    })
    .sort({ createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, { savedJobs: saved.filter((s) => s.job) }, 'Saved jobs fetched.')
  );
});

export const toggleSaveJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const job = await Job.findById(jobId);
  if (!job) throw new ApiError(404, 'Job not found.');

  const existing = await SavedJob.findOne({ candidate: req.user._id, job: jobId });
  if (existing) {
    await existing.deleteOne();
    return res.status(200).json(new ApiResponse(200, { saved: false }, 'Job removed from saved.'));
  }

  await SavedJob.create({ candidate: req.user._id, job: jobId });
  res.status(201).json(new ApiResponse(201, { saved: true }, 'Job saved.'));
});
