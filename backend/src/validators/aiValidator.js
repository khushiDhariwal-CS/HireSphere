import { z } from 'zod';

export const analyzeResumeSchema = z.object({
  resumeId: z.string().optional(),
  resumeText: z.string().max(30000).optional(),
  targetRole: z.string().trim().max(120).optional().default('Software Engineer'),
});

export const matchJobSchema = z.object({
  resumeId: z.string().optional(),
  resumeText: z.string().max(30000).optional(),
  jobId: z.string().optional(),
  jobTitle: z.string().max(140).optional(),
  jobDescription: z.string().max(10000).optional(),
});

export const mockInterviewQuestionsSchema = z.object({
  role: z.string().trim().max(120).min(2, 'Target role is required'),
  experienceLevel: z.enum(['entry', 'mid', 'senior', 'lead']).optional().default('mid'),
  skills: z.array(z.string().max(100)).max(100).optional().default([]),
  count: z.coerce.number().min(1).max(10).optional().default(5),
});

export const mockInterviewEvaluateSchema = z.object({
  role: z.string().trim().max(120).min(2),
  question: z.string().trim().min(5).max(2000),
  answer: z.string().trim().min(5, 'Please provide an answer to evaluate').max(5000),
});

export const coverLetterSchema = z.object({
  resumeId: z.string().optional(),
  resumeText: z.string().max(30000).optional(),
  jobId: z.string().optional(),
  jobTitle: z.string().max(140).optional(),
  companyName: z.string().optional(),
  jobDescription: z.string().max(10000).optional(),
  tone: z.enum(['professional', 'enthusiastic', 'concise', 'executive']).optional().default('professional'),
});

export const skillGapSchema = z.object({
  targetRole: z.string().trim().min(2, 'Target role is required'),
  jobDescription: z.string().max(10000).optional().default(''),
  resumeId: z.string().optional(),
});

export const careerRoadmapSchema = z.object({
  currentRole: z.string().trim().optional().default('Software Developer'),
  targetRole: z.string().trim().min(2, 'Target role is required'),
  timeframeWeeks: z.coerce.number().min(4).max(52).optional().default(12),
});
