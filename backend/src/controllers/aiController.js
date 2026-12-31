import { Resume } from '../models/Resume.js';
import { Job } from '../models/Job.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  analyzeResumeWithAI,
  matchResumeToJobWithAI,
  generateMockInterviewQuestions,
  evaluateMockInterviewAnswer,
  generateCoverLetterWithAI,
  analyzeSkillGapWithAI,
  generateCareerRoadmapWithAI,
} from '../services/geminiService.js';

const resolveResumeText = async (userId, resumeId, providedText) => {
  if (providedText && providedText.trim().length > 20) return providedText.trim();
  const query = resumeId ? { _id: resumeId, candidate: userId } : { candidate: userId, isPrimary: true };
  let resume = await Resume.findOne(query);
  if (!resume && !resumeId) {
    resume = await Resume.findOne({ candidate: userId }).sort({ createdAt: -1 });
  }
  return resume?.extractedText || '';
};

export const analyzeResume = asyncHandler(async (req, res) => {
  const { resumeId, resumeText, targetRole } = req.body;
  const text = await resolveResumeText(req.user._id, resumeId, resumeText);

  if (!text) {
    throw new ApiError(400, 'Please upload a resume or paste your resume text to analyze.');
  }

  const analysis = await analyzeResumeWithAI({ resumeText: text, targetRole });

  if (resumeId) {
    await Resume.findOneAndUpdate(
      { _id: resumeId, candidate: req.user._id },
      {
        aiAnalysis: {
          overallScore: analysis.overallScore,
          atsCompatibility: analysis.atsCompatibility,
          summary: analysis.summary,
          strengths: analysis.strengths,
          improvements: analysis.improvements,
          missingKeywords: analysis.missingKeywords,
          sectionFeedback: analysis.sectionFeedback,
          analyzedAt: new Date(),
        },
      }
    );
  }

  res.status(200).json(new ApiResponse(200, { analysis }, 'Resume analyzed successfully.'));
});

export const matchResumeToJob = asyncHandler(async (req, res) => {
  const { resumeId, resumeText, jobId, jobTitle, jobDescription } = req.body;
  const text = await resolveResumeText(req.user._id, resumeId, resumeText);

  if (!text) {
    throw new ApiError(400, 'Please select a resume or paste resume content.');
  }

  let title = jobTitle || 'Target Role';
  let description = jobDescription || '';
  let requiredSkills = [];

  if (jobId) {
    const job = await Job.findById(jobId);
    if (!job || job.status !== 'active' || job.expiresAt < new Date()) throw new ApiError(404, 'Selected job not found.');
    title = job.title;
    description = job.description;
    requiredSkills = job.skillsRequired || [];
  }

  if (!description.trim()) {
    throw new ApiError(400, 'Please select a job or provide a job description.');
  }

  const match = await matchResumeToJobWithAI({
    resumeText: text,
    jobTitle: title,
    jobDescription: description,
    requiredSkills,
  });

  res.status(200).json(new ApiResponse(200, { match }, 'Job match calculated.'));
});

export const getMockInterviewQuestions = asyncHandler(async (req, res) => {
  const { role, experienceLevel, skills, count } = req.body;
  const result = await generateMockInterviewQuestions({ role, experienceLevel, skills, count });
  res.status(200).json(new ApiResponse(200, result, 'Mock interview questions generated.'));
});

export const evaluateMockInterview = asyncHandler(async (req, res) => {
  const { role, question, answer } = req.body;
  const evaluation = await evaluateMockInterviewAnswer({ role, question, answer });
  res.status(200).json(new ApiResponse(200, { evaluation }, 'Answer evaluated.'));
});

export const generateCoverLetter = asyncHandler(async (req, res) => {
  const { resumeId, resumeText, jobId, jobTitle, companyName, jobDescription, tone } = req.body;
  const text = await resolveResumeText(req.user._id, resumeId, resumeText);

  let title = jobTitle || 'Software Engineer';
  let company = companyName || 'Hiring Team';
  let description = jobDescription || '';

  if (jobId) {
    const job = await Job.findById(jobId);
    if (!job) throw new ApiError(404, 'Job not found.');
    title = job.title;
    company = job.companyName;
    description = job.description;
  }

  const result = await generateCoverLetterWithAI({
    candidateName: req.user.name,
    resumeText: text || `Candidate: ${req.user.name}`,
    jobTitle: title,
    companyName: company,
    jobDescription: description || title,
    tone,
  });

  res.status(200).json(new ApiResponse(200, result, 'Cover letter generated.'));
});

export const analyzeSkillGap = asyncHandler(async (req, res) => {
  const { targetRole, jobDescription, resumeId } = req.body;
  const profile = await CandidateProfile.findOne({ user: req.user._id });
  const text = await resolveResumeText(req.user._id, resumeId, '');

  const analysis = await analyzeSkillGapWithAI({
    currentSkills: profile?.skills || [],
    resumeText: text,
    targetRole,
    jobDescription,
  });

  res.status(200).json(new ApiResponse(200, { analysis }, 'Skill gap analysis complete.'));
});

export const generateCareerRoadmap = asyncHandler(async (req, res) => {
  const { currentRole, targetRole, timeframeWeeks } = req.body;
  const profile = await CandidateProfile.findOne({ user: req.user._id });

  const roadmap = await generateCareerRoadmapWithAI({
    currentRole: currentRole || profile?.headline || 'Developer',
    targetRole,
    currentSkills: profile?.skills || [],
    timeframeWeeks,
  });

  if (profile) {
    profile.careerRoadmap = { ...roadmap, generatedAt: new Date() };
    await profile.save();
  }

  res.status(200).json(new ApiResponse(200, { roadmap }, 'Career roadmap generated.'));
});
