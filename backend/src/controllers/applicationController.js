import { escapeHtml } from "../utils/escapeHtml.js";
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { Resume } from '../models/Resume.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { evaluateCandidateForRecruiterWithAI } from '../services/geminiService.js';
import { sendEmail } from '../services/emailService.js';

export const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, resumeId, coverLetter } = req.body;

  const job = await Job.findById(jobId).populate('recruiter', 'name email');
  if (!job || job.status !== 'active' || job.expiresAt < new Date() || !job.recruiter) {
    throw new ApiError(400, 'This job is no longer accepting applications.');
  }

  const existing = await Application.findOne({ job: jobId, candidate: req.user._id });
  if (existing) {
    throw new ApiError(409, 'You have already applied to this position.');
  }

  let resume = null;
  if (resumeId) {
    resume = await Resume.findOne({ _id: resumeId, candidate: req.user._id });
    if (!resume) throw new ApiError(404, 'Resume not found.');
  } else {
    resume = await Resume.findOne({ candidate: req.user._id, isPrimary: true });
    if (!resume) {
      resume = await Resume.findOne({ candidate: req.user._id }).sort({ createdAt: -1 });
    }
  }

  const profile = await CandidateProfile.findOne({ user: req.user._id });

  const aiEval = await evaluateCandidateForRecruiterWithAI({
    candidateName: req.user.name,
    resumeText: resume?.extractedText || coverLetter || req.user.name,
    candidateSkills: profile?.skills || resume?.parsedSkills || [],
    jobTitle: job.title,
    jobDescription: job.description,
    requiredSkills: job.skillsRequired || [],
  });

  const application = await Application.create({
    job: job._id,
    candidate: req.user._id,
    recruiter: job.recruiter._id,
    resume: resume?._id || null,
    coverLetter,
    status: 'applied',
    aiMatchScore: aiEval.aiMatchScore,
    aiEvaluation: aiEval.aiEvaluation,
    statusHistory: [
      {
        status: 'applied',
        changedBy: req.user._id,
        note: 'Application submitted',
      },
    ],
  });

  // Different candidates may apply concurrently; increment the counter atomically.
  await Job.updateOne({ _id: job._id }, { $inc: { applicantsCount: 1 } });

  await createNotification({
    recipient: job.recruiter._id,
    type: 'application_submitted',
    title: 'New Job Application',
    message: `${req.user.name} applied for ${job.title} (${aiEval.aiMatchScore}% AI match).`,
    link: `/recruiter/applicants?jobId=${job._id}`,
    metadata: { applicationId: application._id, jobId: job._id },
  });

  res.status(201).json(
    new ApiResponse(201, { application }, 'Application submitted successfully.')
  );
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ candidate: req.user._id })
    .populate('job', 'title companyName location workMode employmentType salaryRange status')
    .populate('resume', 'title fileName fileUrl')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, { applications }, 'Applications fetched.'));
});

export const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    candidate: req.user._id,
  });

  if (!application) throw new ApiError(404, 'Application not found.');
  application.status = 'withdrawn';
  application.statusHistory.push({
    status: 'withdrawn',
    changedBy: req.user._id,
    note: 'Withdrawn by candidate',
  });
  await application.save();

  res.status(200).json(new ApiResponse(200, { application }, 'Application withdrawn.'));
});

export const getRecruiterApplications = asyncHandler(async (req, res) => {
  const { jobId, status, sortBy = 'aiMatchScore' } = req.query;
  const filter = { recruiter: req.user._id };
  if (jobId && jobId !== 'all') filter.job = jobId;
  if (status && status !== 'all') filter.status = status;

  const sortOrder = sortBy === 'recent' ? { createdAt: -1 } : { aiMatchScore: -1, createdAt: -1 };

  const applications = await Application.find(filter)
    .populate('candidate', 'name email avatarUrl')
    .populate('job', 'title companyName location workMode skillsRequired')
    .populate('resume', 'title fileName fileUrl parsedSkills extractedText aiAnalysis')
    .sort(sortOrder);

  // Enrich with candidate profile skills/headline
  const candidateIds = applications.map((a) => a.candidate?._id).filter(Boolean);
  const profiles = await CandidateProfile.find({ user: { $in: candidateIds } }).lean();
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  const enriched = applications.map((app) => {
    const obj = app.toObject();
    obj.candidateProfile = app.candidate ? profileMap.get(app.candidate._id.toString()) || null : null;
    if (app.status === 'withdrawn') {
      // A withdrawn application stays in the recruiter's history, but its private
      // résumé, profile and résumé-derived evaluation are no longer available.
      obj.resume = null;
      obj.candidateProfile = null;
      obj.coverLetter = '';
      obj.aiMatchScore = null;
      obj.aiEvaluation = null;
      if (obj.candidate) obj.candidate = { _id: obj.candidate._id, name: obj.candidate.name };
    }
    return obj;
  });

  res.status(200).json(new ApiResponse(200, { applications: enriched }, 'Applicants fetched.'));
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, recruiterNotes, note } = req.body;

  // The status predicate and write must be atomic: a recruiter must not reopen
  // an application that the candidate has withdrawn.
  const changes = { status };
  if (recruiterNotes !== undefined) changes.recruiterNotes = recruiterNotes;
  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, recruiter: req.user._id, status: { $ne: 'withdrawn' } },
    {
      $set: changes,
      $push: { statusHistory: {
        status,
        changedBy: req.user._id,
        note: note || `Status updated to ${status}`,
      } },
    },
    { returnDocument: 'after', runValidators: true },
  )
    .populate('candidate', 'name email')
    .populate('job', 'title companyName');

  if (!application) throw new ApiError(404, 'Application not found.');

  await createNotification({
    recipient: application.candidate._id,
    type: 'application_status',
    title: 'Application Status Updated',
    message: `Your application for ${application.job.title} at ${application.job.companyName} is now "${status}".`,
    link: '/candidate/applications',
    metadata: { applicationId: application._id, status },
  });

  await sendEmail({
    to: application.candidate.email,
    subject: `Application Update: ${application.job.title}`,
    html: `<p>Hi ${escapeHtml(application.candidate.name)},</p><p>Your application for <strong>${escapeHtml(application.job.title)}</strong> at <strong>${escapeHtml(application.job.companyName)}</strong> has been updated to: <strong>${status.toUpperCase()}</strong>.</p>`,
  });

  res.status(200).json(new ApiResponse(200, { application }, 'Application status updated.'));
});

export const reEvaluateApplicationWithAI = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    recruiter: req.user._id,
    status: { $ne: 'withdrawn' },
  })
    .populate('candidate', 'name')
    .populate('job', 'title description skillsRequired')
    .populate('resume', 'extractedText parsedSkills');

  if (!application) throw new ApiError(404, 'Application not found.');

  const profile = await CandidateProfile.findOne({ user: application.candidate._id });

  const aiEval = await evaluateCandidateForRecruiterWithAI({
    candidateName: application.candidate.name,
    resumeText: application.resume?.extractedText || application.coverLetter || application.candidate.name,
    candidateSkills: profile?.skills || application.resume?.parsedSkills || [],
    jobTitle: application.job.title,
    jobDescription: application.job.description,
    requiredSkills: application.job.skillsRequired || [],
  });

  const updated = await Application.findOneAndUpdate(
    { _id: application._id, recruiter: req.user._id, status: { $ne: 'withdrawn' } },
    { $set: { aiMatchScore: aiEval.aiMatchScore, aiEvaluation: aiEval.aiEvaluation } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!updated) throw new ApiError(404, 'Application not found.');

  res.status(200).json(new ApiResponse(200, { application: updated }, 'AI evaluation refreshed.'));
});
