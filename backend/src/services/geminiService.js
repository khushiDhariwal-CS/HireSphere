import { isGeminiConfigured } from '../config/gemini.js';
import { env } from '../config/env.js';
import { extractSkillsFromText } from './resumeParserService.js';

const parseJsonFromGemini = (rawText) => {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
};

// Unpaid Gemini may retain prompts for product improvement. Only the fixed,
// fictional demo endpoint may opt in. User-supplied profiles and résumés never do.
const matchesShape = (value, sample) => {
  if (Array.isArray(sample)) return Array.isArray(value) && value.length <= 30 &&
    value.every(item => sample.length ? matchesShape(item, sample[0]) : typeof item === 'string');
  if (sample && typeof sample === 'object') return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(sample).every(key => matchesShape(value[key], sample[key]));
  if (typeof sample === 'number') return Number.isFinite(value) && value >= 0 && value <= 100;
  return typeof value === typeof sample && (typeof value !== 'string' || value.length <= 16000);
};

const responseSchemaFor = sample => {
  if (Array.isArray(sample)) return { type:'ARRAY', items: responseSchemaFor(sample[0] ?? '') };
  if (sample && typeof sample === 'object') return { type:'OBJECT',
    properties: Object.fromEntries(Object.entries(sample).map(([key,value])=>[key,responseSchemaFor(value)])),
    required: Object.keys(sample) };
  return { type: typeof sample === 'number' ? 'NUMBER' : typeof sample === 'boolean' ? 'BOOLEAN' : 'STRING' };
};

const callGeminiJson = async (prompt, fallbackFn, allowExternal = false) => {
  if (!allowExternal || !isGeminiConfigured()) {
    return { ...fallbackFn(), aiProvider: 'heuristic-fallback' };
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.geminiModel)}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': env.geminiApiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', responseSchema: responseSchemaFor(fallbackFn()), maxOutputTokens: 4096 } }),
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) throw Object.assign(new Error('Gemini HTTP failure'), { status: response.status });
    const payload = await response.json();
    const text = payload.candidates?.[0]?.content?.parts?.filter(part=>!part.thought)
      .map(part=>part.text || '').join('') || '';
    if (!text) throw new Error('Empty model response');
    const parsed = parseJsonFromGemini(text);
    if (!matchesShape(parsed, fallbackFn())) throw new Error('Invalid model response shape');
    return { ...parsed, aiProvider: 'google-gemini' };
  } catch (error) {
    // Never log the provider error message: it may contain a URL or secret.
    const category = Number.isInteger(error?.status) ? `http-${error.status}` :
      error?.message === 'Invalid model response shape' ? 'invalid-shape' :
      error instanceof SyntaxError ? 'invalid-json' : ['AbortError','TimeoutError'].includes(error?.name) ? 'timeout' : error?.message === 'Empty model response' ? 'empty-response' : 'provider-failure';
    console.warn('Gemini request failed; using structured fallback category=' + category);
    return { ...fallbackFn(), aiProvider: 'heuristic-fallback' };
  }
};

export const analyzeResumeWithAI = async ({ resumeText, targetRole = 'Software Engineer', allowExternal = false }) => {
  const prompt = `You are an expert technical recruiter and ATS resume reviewer.
Analyze the following resume for a "${targetRole}" role.
Return ONLY valid JSON with this exact structure:
{
  "overallScore": number (0-100),
  "atsCompatibility": number (0-100),
  "summary": "2-3 sentence executive summary",
  "strengths": ["3-5 specific strengths"],
  "improvements": ["3-5 actionable improvements"],
  "missingKeywords": ["4-8 relevant industry keywords missing"],
  "sectionFeedback": {
    "experience": "feedback on experience bullets and impact metrics",
    "skills": "feedback on technical and soft skills presentation",
    "education": "feedback on education section",
    "formatting": "feedback on structure and ATS readability"
  }
}

Resume Content:
"""
${resumeText.slice(0, 12000)}
"""`;

  return callGeminiJson(prompt, () => {
    const skills = extractSkillsFromText(resumeText);
    const wordCount = resumeText.split(/\s+/).filter(Boolean).length;
    const hasMetrics = /\d+%|\$\d+|\d+\+/.test(resumeText);
    const baseScore = Math.min(92, 58 + Math.min(skills.length * 3, 22) + (hasMetrics ? 8 : 0) + (wordCount > 200 ? 4 : 0));

    return {
      overallScore: baseScore,
      atsCompatibility: Math.min(95, baseScore + 3),
      summary: `Your resume demonstrates ${skills.length > 0 ? `proficiency in ${skills.slice(0, 5).join(', ')}` : 'foundational experience'} for ${targetRole} roles. ${hasMetrics ? 'Quantified achievements strengthen your impact.' : 'Adding measurable outcomes will significantly boost recruiter response rates.'}`,
      strengths: [
        skills.length > 0 ? `Strong technical keyword presence (${skills.slice(0, 4).join(', ')})` : 'Clear document structure',
        hasMetrics ? 'Includes quantifiable metrics and impact numbers' : 'Readable professional narrative',
        wordCount >= 180 ? 'Comprehensive coverage of background and responsibilities' : 'Concise single-page length',
      ],
      improvements: [
        hasMetrics ? 'Lead every bullet with strong action verbs and business outcomes' : 'Quantify achievements with percentages, latency, revenue, or user scale',
        'Tailor the professional summary directly to the target role',
        'Ensure core skills appear both in a dedicated Skills section and within project bullets',
      ],
      missingKeywords: ['System Design', 'CI/CD', 'Unit Testing', 'Cross-functional Collaboration', 'Agile'].filter(
        (kw) => !resumeText.toLowerCase().includes(kw.toLowerCase())
      ),
      sectionFeedback: {
        experience: hasMetrics
          ? 'Good use of metrics; consider highlighting ownership and architectural decisions.'
          : 'Convert responsibility statements into impact-driven accomplishments with numbers.',
        skills: skills.length >= 5
          ? 'Well-balanced skill set. Group skills by category (Languages, Frameworks, Cloud) for faster scanning.'
          : 'Expand your skills section with specific tools, frameworks, and methodologies.',
        education: 'Education section is clear; include relevant coursework or honors if early-career.',
        formatting: 'Use standard section headings and reverse-chronological order for optimal ATS parsing.',
      },
    };
  }, allowExternal);
};

export const matchResumeToJobWithAI = async ({ resumeText, jobTitle, jobDescription, requiredSkills = [], allowExternal = false }) => {
  const prompt = `You are an AI talent matching engine. Compare the candidate resume against the job description.
Return ONLY valid JSON:
{
  "matchScore": number (0-100),
  "summary": "2-3 sentence compatibility assessment",
  "matchedSkills": ["skills present in both"],
  "missingSkills": ["required skills missing from resume"],
  "strengths": ["3 key alignments"],
  "recommendations": ["3 actionable tips to improve fit for this role"]
}

Job Title: ${jobTitle}
Required Skills: ${requiredSkills.join(', ')}
Job Description:
"""
${jobDescription.slice(0, 6000)}
"""

Candidate Resume:
"""
${resumeText.slice(0, 8000)}
"""`;

  return callGeminiJson(prompt, () => {
    const resumeLower = resumeText.toLowerCase();
    const resumeSkills = extractSkillsFromText(resumeText);
    const targetSkills = requiredSkills.length > 0 ? requiredSkills : extractSkillsFromText(jobDescription);
    const matched = targetSkills.filter((s) => resumeLower.includes(s.toLowerCase()));
    const missing = targetSkills.filter((s) => !resumeLower.includes(s.toLowerCase()));
    const ratio = targetSkills.length > 0 ? matched.length / targetSkills.length : 0.65;
    const matchScore = Math.round(Math.min(96, Math.max(32, ratio * 75 + Math.min(resumeSkills.length * 2, 20))));

    return {
      matchScore,
      summary: `Candidate matches ${matched.length} of ${targetSkills.length || 'core'} key requirements for ${jobTitle}. ${missing.length > 0 ? `Addressing ${missing.slice(0, 3).join(', ')} will raise competitiveness.` : 'Strong overall alignment.'}`,
      matchedSkills: matched.length > 0 ? matched : resumeSkills.slice(0, 5),
      missingSkills: missing,
      strengths: [
        matched.length > 0 ? `Direct experience with ${matched.slice(0, 4).join(', ')}` : 'Transferable technical background',
        'Relevant domain vocabulary aligns with job expectations',
      ],
      recommendations: [
        missing.length > 0 ? `Highlight any experience or projects involving ${missing.slice(0, 3).join(', ')}` : 'Emphasize leadership and system-scale impact',
        'Mirror exact terminology from the job description in your resume summary',
        'Prepare concrete STAR-method examples for the top 3 job responsibilities',
      ],
    };
  }, allowExternal);
};

export const generateMockInterviewQuestions = async ({ role, experienceLevel = 'mid', skills = [], count = 5, allowExternal = false }) => {
  const prompt = `Generate ${count} realistic interview questions for a ${experienceLevel}-level ${role} candidate.
Focus skills: ${skills.join(', ') || 'General engineering & problem solving'}.
Return ONLY valid JSON:
{
  "questions": [
    {
      "id": 1,
      "category": "Technical" | "Behavioral" | "System Design",
      "difficulty": "Easy" | "Medium" | "Hard",
      "question": "string",
      "whatRecruitersLookFor": "string"
    }
  ]
}`;

  return callGeminiJson(prompt, () => {
    const focusSkill = skills[0] || 'your primary tech stack';
    const secondSkill = skills[1] || 'system architecture';
    return {
      questions: [
        {
          id: 1,
          category: 'Technical',
          difficulty: 'Medium',
          question: `Walk me through a challenging bug or performance bottleneck you solved using ${focusSkill}. How did you diagnose and verify the fix?`,
          whatRecruitersLookFor: 'Structured debugging methodology, root-cause analysis, and measurable outcome.',
        },
        {
          id: 2,
          category: 'System Design',
          difficulty: experienceLevel === 'senior' ? 'Hard' : 'Medium',
          question: `How would you design a scalable, fault-tolerant service for ${role} workflows incorporating ${secondSkill}?`,
          whatRecruitersLookFor: 'Trade-off awareness, data modeling, caching, error handling, and scalability.',
        },
        {
          id: 3,
          category: 'Behavioral',
          difficulty: 'Medium',
          question: 'Tell me about a time you disagreed with a technical or product decision. How did you handle it and what was the result?',
          whatRecruitersLookFor: 'Collaboration, data-driven persuasion, empathy, and ownership.',
        },
        {
          id: 4,
          category: 'Technical',
          difficulty: 'Medium',
          question: `What best practices do you follow for testing, security, and maintainability in ${focusSkill} projects?`,
          whatRecruitersLookFor: 'Production readiness mindset, automated testing, and clean code principles.',
        },
        {
          id: 5,
          category: 'Behavioral',
          difficulty: 'Easy',
          question: `Why are you interested in a ${role} position right now, and what impact do you want to make in your first 90 days?`,
          whatRecruitersLookFor: 'Role alignment, self-awareness, and proactive execution.',
        },
        ...[
          ['Technical', 'Explain how you would validate and handle errors at an API boundary.', 'Input validation, meaningful errors, and test cases.'],
          ['Technical', 'Describe a trade-off you made while designing a data model.', 'Query patterns, indexes, and consistency.'],
          ['Behavioral', 'How do you prioritize several urgent tasks with limited time?', 'Clear priorities and communication.'],
          ['System Design', 'How would you secure access to a multi-user service?', 'Authentication, authorization, and least privilege.'],
          ['Technical', 'How would you monitor a deployed service and diagnose a slowdown?', 'Metrics, logs, tracing, and verification.'],
        ].map(([category, question, whatRecruitersLookFor], index) => ({
          id: index + 6, category, difficulty: 'Medium', question, whatRecruitersLookFor,
        })),
      ].slice(0, count),
    };
  }, allowExternal);
};

export const evaluateMockInterviewAnswer = async ({ role, question, answer, allowExternal = false }) => {
  const prompt = `Evaluate this candidate's interview answer for a ${role} role.
Question: "${question}"
Candidate Answer: "${answer}"

Return ONLY valid JSON:
{
  "score": number (0-100),
  "clarity": number (0-100),
  "technicalDepth": number (0-100),
  "relevance": number (0-100),
  "feedback": "constructive 2-3 sentence evaluation",
  "strengths": ["2-3 things done well"],
  "improvements": ["2-3 specific ways to elevate the answer"],
  "sampleImprovedAnswer": "concise model answer"
}`;

  return callGeminiJson(prompt, () => {
    const words = answer.trim().split(/\s+/).filter(Boolean).length;
    const hasStructure = /situation|task|action|result|because|therefore|specifically|for example/i.test(answer);
    const hasMetrics = /\d+%|\d+x|\d+ms|\d+/.test(answer);
    const score = Math.min(95, Math.max(42, 48 + Math.min(words / 4, 25) + (hasStructure ? 12 : 0) + (hasMetrics ? 10 : 0)));

    return {
      score: Math.round(score),
      clarity: Math.round(Math.min(95, score + 4)),
      technicalDepth: Math.round(Math.max(40, score - (words < 30 ? 12 : 2))),
      relevance: Math.round(Math.min(96, score + 2)),
      feedback: words < 25
        ? 'Your answer is quite brief. Expand with specific context, technical decisions, and measurable outcomes.'
        : 'Solid response with relevant context. Strengthening the quantifiable impact and trade-offs discussed will make it stand out.',
      strengths: [
        words >= 30 ? 'Provided sufficient detail to understand your approach' : 'Concise and direct opening',
        hasStructure ? 'Good logical flow and reasoning' : 'Addresses the core prompt',
      ],
      improvements: [
        hasMetrics ? 'Highlight team-wide or business-level impact' : 'Include concrete numbers (latency reduced, users served, % improvement)',
        'Use the STAR framework (Situation, Task, Action, Result) to keep the narrative crisp',
      ],
      sampleImprovedAnswer: `In my previous role, we faced a bottleneck where [specific problem]. I took ownership by analyzing [metrics/logs], evaluating two architectural options, and implementing [solution]. As a result, we improved reliability/performance by 35% and documented the pattern for the team.`,
    };
  }, allowExternal);
};

export const generateCoverLetterWithAI = async ({
  candidateName,
  resumeText,
  jobTitle,
  companyName,
  jobDescription,
  tone = 'professional',
  allowExternal = false,
}) => {
  const prompt = `Write a tailored, ${tone} cover letter for ${candidateName} applying for "${jobTitle}" at "${companyName}".
Return ONLY valid JSON:
{
  "subject": "Email subject line",
  "coverLetter": "Complete well-formatted cover letter with paragraphs",
  "keyHighlightsUsed": ["3-4 strengths emphasized"]
}

Job Description:
"""
${jobDescription.slice(0, 4000)}
"""

Candidate Background:
"""
${resumeText.slice(0, 5000)}
"""`;

  return callGeminiJson(prompt, () => {
    const skills = extractSkillsFromText(resumeText).slice(0, 5);
    const skillText = skills.length > 0 ? skills.join(', ') : 'full-stack software engineering and problem-solving';

    return {
      subject: `Application for ${jobTitle} — ${candidateName}`,
      coverLetter: `Dear Hiring Team at ${companyName},\n\nI am excited to apply for the ${jobTitle} position at ${companyName}. With hands-on experience in ${skillText}, I have consistently delivered reliable, user-centric solutions and collaborated closely with cross-functional teams to ship high-impact products.\n\nWhat draws me to ${companyName} is your commitment to building thoughtful, scalable technology. In my recent work, I focused on writing clean, maintainable code, optimizing performance, and translating complex requirements into intuitive user experiences—skills that directly align with the goals outlined in your ${jobTitle} role.\n\nI would welcome the opportunity to discuss how my background and enthusiasm can contribute to ${companyName}'s continued success. Thank you for your time and consideration.\n\nSincerely,\n${candidateName}`,
      keyHighlightsUsed: skills.length > 0 ? skills : ['Technical execution', 'Cross-functional collaboration', 'Role alignment'],
    };
  }, allowExternal);
};

export const analyzeSkillGapWithAI = async ({ currentSkills = [], resumeText = '', targetRole, jobDescription = '', allowExternal = false }) => {
  const prompt = `Perform a Skill Gap Analysis for a candidate targeting "${targetRole}".
Current Skills: ${currentSkills.join(', ')}
Resume Context: ${resumeText.slice(0, 4000)}
Target Job Description: ${jobDescription.slice(0, 4000)}

Return ONLY valid JSON:
{
  "readinessScore": number (0-100),
  "matchingSkills": ["skills candidate already has"],
  "missingCriticalSkills": [
    { "skill": "string", "priority": "High" | "Medium" | "Low", "reason": "why it matters" }
  ],
  "recommendedActions": ["3-5 concrete next steps"]
}`;

  return callGeminiJson(prompt, () => {
    const detected = new Set([...currentSkills, ...extractSkillsFromText(resumeText)].map((s) => s.trim()).filter(Boolean));
    const targetSkills = jobDescription
      ? extractSkillsFromText(jobDescription)
      : ['TypeScript', 'React', 'Node.js', 'Docker', 'AWS', 'System Design', 'CI/CD'];
    const matching = targetSkills.filter((s) => [...detected].some((d) => d.toLowerCase() === s.toLowerCase()));
    const missing = targetSkills.filter((s) => ![...detected].some((d) => d.toLowerCase() === s.toLowerCase()));
    const readinessScore = targetSkills.length > 0
      ? Math.round(Math.min(95, Math.max(35, (matching.length / targetSkills.length) * 85 + 15)))
      : 70;

    return {
      readinessScore,
      matchingSkills: matching.length > 0 ? matching : [...detected].slice(0, 6),
      missingCriticalSkills: missing.map((skill, idx) => ({
        skill,
        priority: idx < 2 ? 'High' : idx < 4 ? 'Medium' : 'Low',
        reason: `Frequently required for ${targetRole} roles to build and scale production systems.`,
      })),
      recommendedActions: [
        missing[0] ? `Build a focused mini-project using ${missing[0]} and publish it on GitHub` : 'Deepen system design and architecture fundamentals',
        'Practice explaining trade-offs and performance benchmarks in technical interviews',
        'Update your resume with newly acquired skills and measurable project outcomes',
      ],
    };
  }, allowExternal);
};

export const generateCareerRoadmapWithAI = async ({
  currentRole = 'Developer',
  targetRole,
  currentSkills = [],
  timeframeWeeks = 12,
  allowExternal = false,
}) => {
  const prompt = `Create a personalized ${timeframeWeeks}-week Career Roadmap from "${currentRole}" to "${targetRole}".
Current Skills: ${currentSkills.join(', ') || 'Foundational programming'}
Return ONLY valid JSON:
{
  "title": "Career Roadmap title",
  "summary": "2-sentence strategic overview",
  "phases": [
    {
      "phase": "Phase 1: Weeks 1-4",
      "focus": "Core theme",
      "milestones": ["3 specific learning milestones"],
      "projectIdea": "Hands-on portfolio project",
      "resources": ["2-3 recommended learning resources"]
    }
  ]
}`;

  return callGeminiJson(prompt, () => {
    const phaseLen = Math.max(2, Math.round(timeframeWeeks / 3));
    return {
      title: `${timeframeWeeks}-Week Roadmap to ${targetRole}`,
      summary: `A structured progression from ${currentRole} to ${targetRole}, balancing core technical depth, real-world portfolio projects, and interview readiness.`,
      phases: [
        {
          phase: `Phase 1: Weeks 1–${phaseLen}`,
          focus: 'Core Foundations & Skill Alignment',
          milestones: [
            `Audit job descriptions for ${targetRole} and master top 3 missing fundamentals`,
            'Complete structured hands-on exercises and code reviews',
            'Document learnings in clean technical notes or blog posts',
          ],
          projectIdea: `Build a production-structured starter service tailored to ${targetRole}`,
          resources: ['Official Documentation & Architecture Guides', 'Interactive Coding Challenges'],
        },
        {
          phase: `Phase 2: Weeks ${phaseLen + 1}–${phaseLen * 2}`,
          focus: 'Applied Architecture & Portfolio Proof',
          milestones: [
            'Design and deploy a full-featured capstone project with tests and CI/CD',
            'Benchmark performance, add observability, and write thorough README docs',
            'Contribute to an open-source repository or peer code review',
          ],
          projectIdea: `End-to-end ${targetRole} capstone deployed to the cloud with automated tests`,
          resources: ['System Design Primer', 'Cloud Deployment & Testing Best Practices'],
        },
        {
          phase: `Phase 3: Weeks ${phaseLen * 2 + 1}–${timeframeWeeks}`,
          focus: 'Interview Mastery & Job Search Execution',
          milestones: [
            'Run 5+ AI Mock Interviews covering technical, system design, and behavioral rounds',
            'Tailor resume and cover letters for target companies using ATS keyword matching',
            'Network with hiring managers and apply strategically to high-match roles',
          ],
          projectIdea: 'Portfolio polish + 30-second elevator pitch & STAR story bank',
          resources: ['HireSphere AI Mock Interviewer', 'STAR Behavioral Framework'],
        },
      ],
    };
  }, allowExternal);
};

export const evaluateCandidateForRecruiterWithAI = async ({
  candidateName,
  resumeText,
  candidateSkills = [],
  jobTitle,
  jobDescription,
  requiredSkills = [],
}) => {
  const match = await matchResumeToJobWithAI({
    resumeText: `${resumeText}\nSkills: ${candidateSkills.join(', ')}`,
    jobTitle,
    jobDescription,
    requiredSkills,
  });

  return {
    aiMatchScore: match.matchScore,
    aiEvaluation: {
      summary: `${candidateName}: ${match.summary}`,
      strengths: match.strengths || [],
      gaps: match.missingSkills || [],
      recommendation:
        match.matchScore >= 75
          ? 'Strong fit — recommended for recruiter review and shortlist consideration.'
          : match.matchScore >= 55
          ? 'Moderate fit — review transferable experience and project depth.'
          : 'Partial fit — missing several stated requirements; human review advised.',
      evaluatedAt: new Date(),
    },
    aiProvider: match.aiProvider,
  };
};
