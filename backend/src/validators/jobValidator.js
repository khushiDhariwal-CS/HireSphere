import { z } from 'zod';

export const createJobSchema = z.object({
  title: z.string().trim().min(3, 'Job title is required').max(140),
  companyName: z.string().trim().min(2).max(120).optional(),
  description: z.string().min(20, 'Description must be at least 20 characters').max(10000),
  requirements: z.array(z.string().trim().min(1)).optional(),
  responsibilities: z.array(z.string().trim().min(1)).optional(),
  skillsRequired: z.array(z.string().trim().min(1)).min(1, 'Add at least one required skill'),
  location: z.string().trim().min(2, 'Location is required').max(120),
  workMode: z.enum(['remote', 'hybrid', 'onsite']).default('hybrid'),
  employmentType: z
    .enum(['full-time', 'part-time', 'contract', 'internship', 'freelance'])
    .default('full-time'),
  experienceLevel: z.enum(['entry', 'mid', 'senior', 'lead', 'executive']).default('mid'),
  minYearsExperience: z.coerce.number().min(0).max(50).default(0),
  salaryRange: z
    .object({
      min: z.coerce.number().min(0).default(0),
      max: z.coerce.number().min(0).default(0),
      currency: z.string().default('USD'),
    })
    .optional(),
  department: z.string().trim().max(80).default('Engineering'),
  status: z.enum(['active', 'paused', 'closed', 'expired']).default('active'),
  expiresAt: z.string().refine(v => Number.isFinite(Date.parse(v)), "Invalid expiration date").optional(),
});

export const updateJobSchema = z.object(Object.fromEntries(
  Object.entries(createJobSchema.shape).map(([name, schema]) => [
    name, (schema instanceof z.ZodDefault ? schema.unwrap() : schema).optional(),
  ])
));
export const publicJobQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(''),
  location: z.string().trim().max(120).optional(),
  workMode: z.enum(['all', 'remote', 'hybrid', 'onsite']).optional(),
  employmentType: z.enum(['all', 'full-time', 'part-time', 'contract', 'internship', 'freelance']).optional(),
  experienceLevel: z.enum(['all', 'entry', 'mid', 'senior', 'lead', 'executive']).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});
export const recruiterJobQuerySchema = z.object({
  status: z.enum(['all', 'active', 'paused', 'closed', 'expired']).optional(),
});
