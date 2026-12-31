import { z } from 'zod';
const search = z.string().trim().max(120).optional().default('');
export const usersQuery = z.object({ search, role: z.enum(['all','candidate','recruiter','admin']).optional(), status: z.enum(['all','active','suspended']).optional() });
export const jobsQuery = z.object({ search, status: z.enum(['all','active','paused','closed','expired']).optional() });
export const reportsQuery = z.object({ status: z.enum(['all','open','investigating','resolved','dismissed']).optional() });
export const suspendUserSchema = z.object({ isSuspended: z.boolean(), suspensionReason: z.string().max(500).optional().default('') });
export const jobStatusSchema = z.object({ status: z.enum(['active','paused','closed','expired']).optional(), isFlagged: z.boolean().optional() });
export const reportSchema = z.object({ targetType: z.enum(['job','user','application']), targetId: z.string().regex(/^[a-f0-9]{24}$/i), reason: z.string().trim().min(1).max(300), details: z.string().max(2000).optional().default('') });
export const resolveReportSchema = z.object({ status: z.enum(['investigating','resolved','dismissed']).optional().default('resolved'), adminNote: z.string().max(2000).optional() });
