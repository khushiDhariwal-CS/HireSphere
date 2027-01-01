import { Router } from 'express';
import { runGeminiDemo } from '../controllers/geminiDemoController.js';
import {
  analyzeResume,
  matchResumeToJob,
  getMockInterviewQuestions,
  evaluateMockInterview,
  generateCoverLetter,
  analyzeSkillGap,
  generateCareerRoadmap,
} from '../controllers/aiController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  analyzeResumeSchema,
  matchJobSchema,
  mockInterviewQuestionsSchema,
  mockInterviewEvaluateSchema,
  coverLetterSchema,
  skillGapSchema,
  careerRoadmapSchema,
} from '../validators/aiValidator.js';

const router = Router();

router.use(authenticate, authorizeRoles('candidate'));

router.post('/demo/:tool', runGeminiDemo);

router.post('/resume-analyze', validate(analyzeResumeSchema), analyzeResume);
router.post('/job-match', validate(matchJobSchema), matchResumeToJob);
router.post('/mock-interview/questions', validate(mockInterviewQuestionsSchema), getMockInterviewQuestions);
router.post('/mock-interview/evaluate', validate(mockInterviewEvaluateSchema), evaluateMockInterview);
router.post('/cover-letter', validate(coverLetterSchema), generateCoverLetter);
router.post('/skill-gap', validate(skillGapSchema), analyzeSkillGap);
router.post('/career-roadmap', validate(careerRoadmapSchema), generateCareerRoadmap);

export default router;
