import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Resume } from '../models/Resume.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { storeResume, getResumePath, removeResume } from '../services/privateResumeService.js';
import { extractTextFromBuffer, extractSkillsFromText } from '../services/resumeParserService.js';

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a resume file (PDF or TXT).');
  }

  const title = (typeof req.body.title === 'string' ? req.body.title.trim() : '') ||
    req.file.originalname.replace(/\.[^.]+$/, '');
  if (!title || title.length > 120) throw new ApiError(400, 'Resume title must be 1–120 characters.');
  const id = new mongoose.Types.ObjectId();
  const publicId = await storeResume(req.file);
  const url = `/api/resumes/${id}/download`;
  const extractedText = await extractTextFromBuffer(req.file);
  const parsedSkills = extractSkillsFromText(extractedText);

  const existingCount = await Resume.countDocuments({ candidate: req.user._id });
  const isPrimary = existingCount === 0 || req.body.isPrimary === 'true';

  if (isPrimary) {
    await Resume.updateMany({ candidate: req.user._id }, { isPrimary: false });
  }

  let resume;
  try {
    resume = await Resume.create({
    _id: id,
    candidate: req.user._id,
    title,
    fileName: req.file.originalname,
    fileUrl: url,
    publicId,
    fileType: req.file.mimetype,
    fileSize: req.file.size,
    extractedText,
    parsedSkills,
    isPrimary,
  });
  } catch (error) {
    await removeResume(publicId);
    throw error;
  }

  if (isPrimary) {
    const profile = await CandidateProfile.findOne({ user: req.user._id });
    if (profile) {
      profile.primaryResume = resume._id;
      const mergedSkills = Array.from(new Set([...(profile.skills || []), ...parsedSkills]));
      profile.skills = mergedSkills;
      await profile.save();
    }
  }

  res.status(201).json(new ApiResponse(201, { resume }, 'Resume uploaded successfully.'));
});

export const getMyResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ candidate: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { resumes }, 'Resumes fetched.'));
});

export const setPrimaryResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, candidate: req.user._id });
  if (!resume) throw new ApiError(404, 'Resume not found.');

  await Resume.updateMany({ candidate: req.user._id }, { isPrimary: false });
  resume.isPrimary = true;
  await resume.save();

  await CandidateProfile.findOneAndUpdate(
    { user: req.user._id },
    { primaryResume: resume._id }
  );

  res.status(200).json(new ApiResponse(200, { resume }, 'Primary resume updated.'));
});

export const deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, candidate: req.user._id });
  if (!resume) throw new ApiError(404, 'Resume not found.');

  await removeResume(resume.publicId);
  await resume.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Resume deleted.'));
});

export const downloadResume = asyncHandler(async (req, res, next) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) throw new ApiError(404, 'Resume not found.');
  const isOwner = req.user.role === 'candidate' && String(resume.candidate) === String(req.user._id);
  const canRecruiterAccess = req.user.role === 'recruiter' && await Application.exists({
    recruiter: req.user._id,
    resume: resume._id,
    status: { $ne: 'withdrawn' },
  });
  if (!isOwner && !canRecruiterAccess) throw new ApiError(404, 'Resume not found.');
  res.set('Cache-Control', 'private, no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  const safeName = String(resume.fileName || 'resume').replace(/[\r\n"\\/]/g, '_');
  res.download(getResumePath(resume.publicId), safeName, error => {
    if (error && !res.headersSent) next(new ApiError(404, 'Resume file unavailable.'));
    else if (error) next(error);
  });
});
