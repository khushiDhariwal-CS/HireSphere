import mongoose from 'mongoose';

const recruiterProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    companyName: { type: String, required: true, trim: true, default: 'My Company' },
    companyLogo: { type: String, default: '' },
    companyWebsite: { type: String, default: '' },
    industry: { type: String, default: 'Technology' },
    companySize: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '500+'],
      default: '11-50',
    },
    location: { type: String, default: '' },
    designation: { type: String, default: 'Talent Acquisition Specialist' },
    aboutCompany: { type: String, default: '', maxlength: 2500 },
    isVerifiedCompany: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const RecruiterProfile = mongoose.model('RecruiterProfile', recruiterProfileSchema);
