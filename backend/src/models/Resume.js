import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      default: '',
    },
    fileType: {
      type: String,
      default: 'application/pdf',
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    extractedText: {
      type: String,
      default: '',
    },
    parsedSkills: [{ type: String, trim: true }],
    aiAnalysis: {
      overallScore: { type: Number, min: 0, max: 100, default: null },
      atsCompatibility: { type: Number, min: 0, max: 100, default: null },
      summary: { type: String, default: '' },
      strengths: [{ type: String }],
      improvements: [{ type: String }],
      missingKeywords: [{ type: String }],
      sectionFeedback: {
        experience: { type: String, default: '' },
        skills: { type: String, default: '' },
        education: { type: String, default: '' },
        formatting: { type: String, default: '' },
      },
      analyzedAt: { type: Date, default: null },
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const Resume = mongoose.model('Resume', resumeSchema);
