import mongoose from 'mongoose';
import { isGeminiConfigured } from '../config/gemini.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { analyzeResumeWithAI, matchResumeToJobWithAI, generateMockInterviewQuestions,
  evaluateMockInterviewAnswer, generateCoverLetterWithAI, analyzeSkillGapWithAI,
  generateCareerRoadmapWithAI } from '../services/geminiService.js';

// Nothing from req.user, body, query or stored applicant data is passed to Google.
const resume = 'Fictional sample: built a React dashboard and Node.js REST API, wrote Jest tests, and designed MongoDB models for a classroom project.';
const role = 'Full-Stack Software Engineer';
const description = 'Fictional job: build React and TypeScript interfaces and Node.js APIs backed by MongoDB; add Docker, CI/CD and automated tests.';
const skills = ['React', 'Node.js', 'MongoDB'];
const samples = Object.freeze({
  resume: allowExternal => analyzeResumeWithAI({ resumeText: resume, targetRole: role, allowExternal }),
  match: allowExternal => matchResumeToJobWithAI({ resumeText: resume, jobTitle: role, jobDescription: description, requiredSkills: ['React', 'TypeScript', 'Node.js','Docker'], allowExternal }),
  questions: allowExternal => generateMockInterviewQuestions({ role, experienceLevel:'entry', skills, count: 5, allowExternal }),
  evaluation: allowExternal => evaluateMockInterviewAnswer({ role, question: 'How would you debug a slow fictional API?', answer: 'I would reproduce the problem, inspect response timings, check database indexes and run a load test to compare before and after.', allowExternal }),
  cover: allowExternal => generateCoverLetterWithAI({ candidateName: 'Fictional Candidate', resumeText: resume, jobTitle: role, companyName: 'Example Demo Company', jobDescription: description, allowExternal }),
  gap: allowExternal => analyzeSkillGapWithAI({ currentSkills: skills, resumeText: resume, targetRole: role, jobDescription: description, allowExternal }),
  roadmap: allowExternal => generateCareerRoadmapWithAI({ currentRole: 'Junior Developer', targetRole: role, currentSkills: skills, timeframeWeeks: 12, allowExternal }),
});

async function reserveDemoRequest() {
  const key = new Date().toISOString().slice(0, 10);
  try {
    // A single durable, atomic daily limit protects the free project across instances.
    const result = await mongoose.connection.db.collection('gemini_demo_usage').findOneAndUpdate(
      { _id: key, count: { $lt: 20 } },
      { $inc: { count: 1 }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true, returnDocument: 'after' }
    );
    return Boolean(result);
  } catch (error) {
    if (error.code === 11000) return false;
    throw error;
  }
}

export const runGeminiDemo = asyncHandler(async (req, res) => {
  const tool = req.params.tool;
  if (!Object.hasOwn(samples, tool)) throw new ApiError(404, 'Unknown demonstration.');
  const allowExternal = isGeminiConfigured() && await reserveDemoRequest();
  const result = await samples[tool](allowExternal);
  res.set('Cache-Control', 'private, no-store');
  res.status(200).json(new ApiResponse(200, { ...result, fictionalDemo: true },
    result.aiProvider === 'google-gemini' ? 'Gemini sample generated.' : 'Local sample generated; external quota or service unavailable.'));
});
