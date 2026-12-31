import { z } from 'zod';

export const candidateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  headline: z.string().trim().max(140).optional(),
  bio: z.string().max(2000).optional(),
  phone: z.string().max(30).optional(),
  location: z.string().max(120).optional(),
  skills: z.array(z.string().trim().min(1)).optional(),
  yearsOfExperience: z.coerce.number().min(0).max(60).optional(),
  desiredRoles: z.array(z.string().trim().min(1)).optional(),
  preferredWorkMode: z.enum(['remote', 'hybrid', 'onsite', 'any']).optional(),
  expectedSalary: z
    .object({
      min: z.coerce.number().min(0).optional(),
      max: z.coerce.number().min(0).optional(),
      currency: z.string().max(10).optional(),
    })
    .optional(),
  portfolioUrl: z.string().max(300).refine(v => !v || /^https?:\/\//i.test(v), "URL must use HTTP or HTTPS").optional(),
  linkedinUrl: z.string().max(300).refine(v => !v || /^https?:\/\//i.test(v), "URL must use HTTP or HTTPS").optional(),
  githubUrl: z.string().max(300).refine(v => !v || /^https?:\/\//i.test(v), "URL must use HTTP or HTTPS").optional(),
  experience: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        company: z.string().trim().min(1),
        location: z.string().optional(),
        startDate: z.string().min(1),
        endDate: z.string().optional(),
        current: z.boolean().optional(),
        description: z.string().optional(),
      })
    )
    .optional(),
  education: z
    .array(
      z.object({
        institution: z.string().trim().min(1),
        degree: z.string().trim().min(1),
        fieldOfStudy: z.string().optional(),
        startYear: z.string().optional(),
        endYear: z.string().optional(),
      })
    )
    .optional(),
});

export const recruiterProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  companyName: z.string().trim().min(2).max(120).optional(),
  companyWebsite: z.string().max(300).refine(v => !v || /^https?:\/\//i.test(v), "URL must use HTTP or HTTPS").optional(),
  industry: z.string().max(100).optional(),
  companySize: z.enum(['1-10', '11-50', '51-200', '201-500', '500+']).optional(),
  location: z.string().max(120).optional(),
  designation: z.string().max(100).optional(),
  aboutCompany: z.string().max(2500).optional(),
});
