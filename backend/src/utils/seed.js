import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { RecruiterProfile } from '../models/RecruiterProfile.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { Notification } from '../models/Notification.js';

const seed = async () => {
  if (env.nodeEnv === 'production' || process.env.ALLOW_DEMO_SEED !== 'true' ||
      !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/hiresphere_demo$/.test(env.mongodbUri)) {
    throw new Error('Demo seed requires ALLOW_DEMO_SEED=true and an isolated hiresphere_demo database on loopback.');
  }
  const demoPassword = process.env.DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 12 || Buffer.byteLength(demoPassword) > 72) {
    throw new Error('Configure DEMO_PASSWORD with 12 or more characters (at most 72 UTF-8 bytes).');
  }
  await connectDB();
  const existing = await mongoose.connection.db.listCollections({}, { nameOnly: true }).toArray();
  for (const collection of existing) {
    if (await mongoose.connection.db.collection(collection.name).countDocuments({}) > 0) {
      await mongoose.disconnect();
      throw new Error('Refusing to seed a nonempty database.');
    }
  }

  console.log('Seeding HireSphere AI database...');

  const admin = await User.create({
    name: 'Elena Vance (Admin)',
    email: 'admin@example.test',
    password: demoPassword,
    role: 'admin',
  });

  const recruiter = await User.create({
    name: 'Marcus Chen',
    email: 'recruiter@example.test',
    password: demoPassword,
    role: 'recruiter',
  });

  const recruiterProfile = await RecruiterProfile.create({
    user: recruiter._id,
    companyName: 'Veloce Cloud Systems',
    companyWebsite: 'https://velocecloud.example.com',
    industry: 'Cloud & AI Infrastructure',
    companySize: '51-200',
    location: 'San Francisco, CA (Hybrid)',
    designation: 'Head of Engineering Talent',
    aboutCompany: 'Veloce Cloud builds developer-first observability and distributed compute tooling for modern engineering teams.',
    isVerifiedCompany: true,
  });

  const candidate = await User.create({
    name: 'Aarav Sharma',
    email: 'candidate@example.test',
    password: demoPassword,
    role: 'candidate',
  });

  await CandidateProfile.create({
    user: candidate._id,
    headline: 'Full-Stack Software Engineer | React, Node.js, TypeScript',
    bio: 'Product-minded full-stack engineer with 3+ years building responsive SaaS applications, REST/GraphQL APIs, and AI-enabled workflows.',
    location: 'Bengaluru / Remote',
    skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'Express', 'Tailwind CSS', 'Docker', 'AWS'],
    yearsOfExperience: 3,
    desiredRoles: ['Full Stack Engineer', 'Frontend Engineer', 'Backend Engineer'],
    preferredWorkMode: 'remote',
    expectedSalary: { min: 95000, max: 135000, currency: 'USD' },
    experience: [
      {
        title: 'Software Engineer',
        company: 'NovaStack Labs',
        location: 'Remote',
        startDate: '2023-01',
        endDate: 'Present',
        current: true,
        description: 'Led development of analytics dashboards and Node.js microservices serving 120k monthly active users.',
      },
    ],
    education: [
      {
        institution: 'National Institute of Technology',
        degree: 'B.Tech',
        fieldOfStudy: 'Computer Science',
        startYear: '2019',
        endYear: '2023',
      },
    ],
    profileCompleteness: 85,
  });

  const jobs = await Job.insertMany([
    {
      recruiter: recruiter._id,
      recruiterProfile: recruiterProfile._id,
      title: 'Senior Full-Stack Engineer (React & Node.js)',
      companyName: 'Veloce Cloud Systems',
      description: 'We are looking for a Senior Full-Stack Engineer to architect customer-facing observability dashboards and high-throughput Node.js APIs. You will collaborate closely with product designers and distributed systems engineers.',
      requirements: ['3+ years with React, TypeScript, and Node.js', 'Experience with MongoDB or PostgreSQL', 'Strong understanding of REST APIs and security'],
      responsibilities: ['Build intuitive SaaS interfaces', 'Design scalable backend endpoints', 'Mentor junior engineers'],
      skillsRequired: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'Tailwind CSS', 'AWS'],
      location: 'San Francisco, CA',
      workMode: 'remote',
      employmentType: 'full-time',
      experienceLevel: 'senior',
      minYearsExperience: 3,
      salaryRange: { min: 130000, max: 175000, currency: 'USD' },
      department: 'Engineering',
      status: 'active',
    },
    {
      recruiter: recruiter._id,
      recruiterProfile: recruiterProfile._id,
      title: 'Frontend Product Engineer',
      companyName: 'Veloce Cloud Systems',
      description: 'Craft fast, accessible, and human-centered web experiences in React and Tailwind CSS. Ideal for engineers who care deeply about typography, state management, and micro-interactions.',
      requirements: ['Proficiency in React, Redux Toolkit, and Tailwind CSS', 'Eye for design systems and accessibility'],
      responsibilities: ['Own core dashboard modules', 'Optimize Core Web Vitals'],
      skillsRequired: ['React', 'JavaScript', 'Redux', 'Tailwind CSS', 'REST API'],
      location: 'New York, NY',
      workMode: 'hybrid',
      employmentType: 'full-time',
      experienceLevel: 'mid',
      minYearsExperience: 2,
      salaryRange: { min: 110000, max: 145000, currency: 'USD' },
      department: 'Product Engineering',
      status: 'active',
    },
    {
      recruiter: recruiter._id,
      recruiterProfile: recruiterProfile._id,
      title: 'AI & Backend Platform Engineer',
      companyName: 'Veloce Cloud Systems',
      description: 'Build reliable AI orchestration pipelines using Node.js, Python, and LLM APIs. Help scale real-time evaluation and ranking systems.',
      requirements: ['Strong Node.js or Python backend skills', 'Experience with LLM APIs, Docker, and Redis'],
      responsibilities: ['Develop AI service integrations', 'Monitor latency and reliability'],
      skillsRequired: ['Node.js', 'Python', 'Docker', 'Kubernetes', 'LLM', 'MongoDB'],
      location: 'Austin, TX',
      workMode: 'remote',
      employmentType: 'full-time',
      experienceLevel: 'mid',
      minYearsExperience: 2,
      salaryRange: { min: 125000, max: 165000, currency: 'USD' },
      department: 'AI Platform',
      status: 'active',
    },
  ]);

  await Notification.create({
    recipient: candidate._id,
    type: 'system',
    title: 'Welcome to HireSphere AI',
    message: 'Upload your resume to unlock AI Resume Analysis, Job Matching, and Personalized Career Roadmaps.',
    link: '/candidate/resumes',
  });

  console.log('Seed complete!');
  console.log('Demo Accounts:');
  console.log('  Candidate: candidate@example.test / configured DEMO_PASSWORD');
  console.log('  Recruiter: recruiter@example.test / configured DEMO_PASSWORD');
  console.log('  Admin:     admin@example.test / configured DEMO_PASSWORD');
  console.log(`  Created ${jobs.length} sample jobs.`);

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
