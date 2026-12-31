import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      default: null,
    },
    coverLetter: {
      type: String,
      default: '',
      maxlength: 8000,
    },
    status: {
      type: String,
      enum: ['applied', 'reviewing', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn'],
      default: 'applied',
      index: true,
    },
    aiMatchScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    aiEvaluation: {
      summary: { type: String, default: '' },
      strengths: [{ type: String }],
      gaps: [{ type: String }],
      recommendation: { type: String, default: '' },
      evaluatedAt: { type: Date, default: null },
    },
    recruiterNotes: {
      type: String,
      default: '',
      maxlength: 3000,
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: { type: String, default: '' },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });

export const Application = mongoose.model('Application', applicationSchema);
