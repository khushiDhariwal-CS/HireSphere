import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: '' },
    startDate: { type: String, required: true },
    endDate: { type: String, default: 'Present' },
    current: { type: Boolean, default: false },
    description: { type: String, default: '' },
  },
  { _id: true }
);

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, default: '' },
    startYear: { type: String, default: '' },
    endYear: { type: String, default: '' },
  },
  { _id: true }
);

const candidateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    headline: { type: String, default: '', trim: true, maxlength: 140 },
    bio: { type: String, default: '', maxlength: 2000 },
    phone: { type: String, default: '' },
    location: { type: String, default: '', index: true },
    skills: [{ type: String, trim: true }],
    yearsOfExperience: { type: Number, default: 0, min: 0, max: 60 },
    desiredRoles: [{ type: String, trim: true }],
    preferredWorkMode: {
      type: String,
      enum: ['remote', 'hybrid', 'onsite', 'any'],
      default: 'any',
    },
    expectedSalary: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
    },
    portfolioUrl: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    experience: [experienceSchema],
    education: [educationSchema],
    primaryResume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      default: null,
    },
    careerRoadmap: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    profileCompleteness: { type: Number, default: 20, min: 0, max: 100 },
  },
  { timestamps: true }
);

candidateProfileSchema.index({ skills: 1 });

export const CandidateProfile = mongoose.model('CandidateProfile', candidateProfileSchema);
