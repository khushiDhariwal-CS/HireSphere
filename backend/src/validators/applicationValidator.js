import { z } from 'zod';

export const applyJobSchema = z.object({
  jobId: z.string().min(1, 'Job ID is required'),
  resumeId: z.string().optional().nullable(),
  coverLetter: z.string().max(8000).optional().default(''),
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum([
    'applied',
    'reviewing',
    'shortlisted',
    'interview',
    'offered',
    'rejected',
  ]),
  recruiterNotes: z.string().max(3000).optional(),
  note: z.string().max(500).optional(),
});

export const scheduleInterviewSchema = z.object({
  applicationId: z.string().min(1, 'Application ID is required'),
  scheduledAt: z.string().refine(v => Number.isFinite(Date.parse(v)) && Date.parse(v) > Date.now(), 'A future interview date is required'),
  durationMinutes: z.coerce.number().min(15).max(240).default(45),
  mode: z.enum(['video', 'phone', 'onsite']).default('video'),
  meetingLink: z.string().max(500).refine(v => !v || /^https?:\/\//i.test(v), 'Meeting link must use HTTP or HTTPS').optional().default(''),
  location: z.string().max(200).optional().default(''),
  round: z.string().max(100).optional().default('Technical Round 1'),
  notes: z.string().max(2000).optional().default(''),
});

export const updateInterviewSchema = z.object({
  status: z.enum(['scheduled','completed','cancelled','rescheduled']).optional(),
  feedback: z.string().max(2000).optional(),
  scheduledAt: z.string().refine(v => Number.isFinite(Date.parse(v)) && Date.parse(v) > Date.now(), 'A future interview date is required').optional(),
});
export const recruiterApplicationsQuery = z.object({
  jobId: z.string().regex(/^(all|[a-f0-9]{24})$/i).optional(),
  status: z.enum(['all','applied','reviewing','shortlisted','interview','offered','rejected','withdrawn']).optional(),
  sortBy: z.enum(['aiMatchScore','recent']).optional().default('aiMatchScore'),
});
