import { escapeHtml } from "../utils/escapeHtml.js";
import { Interview } from '../models/Interview.js';
import { Application } from '../models/Application.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { sendEmail } from '../services/emailService.js';

export const scheduleInterview = asyncHandler(async (req, res) => {
  const { applicationId, scheduledAt, durationMinutes, mode, meetingLink, location, round, notes } = req.body;

  const application = await Application.findOne({
    _id: applicationId,
    recruiter: req.user._id,
    status: { $ne: 'withdrawn' },
  })
    .populate('candidate', 'name email')
    .populate('job', 'title companyName');

  if (!application) throw new ApiError(404, 'Application not found.');

  const interview = await Interview.create({
    application: application._id,
    job: application.job._id,
    candidate: application.candidate._id,
    recruiter: req.user._id,
    scheduledAt: new Date(scheduledAt),
    durationMinutes,
    mode,
    meetingLink,
    location,
    round,
    notes,
  });

  // Do not restore a withdrawn application if a withdrawal races scheduling.
  const updated = await Application.findOneAndUpdate(
    { _id: application._id, recruiter: req.user._id, status: { $ne: 'withdrawn' } },
    application.status === 'interview'
      ? { $set: { status: 'interview' } }
      : {
        $set: { status: 'interview' },
        $push: { statusHistory: {
          status: 'interview',
          changedBy: req.user._id,
          note: `Interview scheduled (${round})`,
        } },
      },
    { returnDocument: 'after', runValidators: true },
  );
  if (!updated) {
    await Interview.deleteOne({ _id: interview._id, recruiter: req.user._id });
    throw new ApiError(404, 'Application not found.');
  }

  const formattedDate = new Date(scheduledAt).toLocaleString();
  await createNotification({
    recipient: application.candidate._id,
    type: 'interview_scheduled',
    title: 'Interview Scheduled',
    message: `Your ${round} for ${application.job.title} at ${application.job.companyName} is scheduled for ${formattedDate}.`,
    link: '/candidate/interviews',
    metadata: { interviewId: interview._id },
  });

  await sendEmail({
    to: application.candidate.email,
    subject: `Interview Invitation: ${application.job.title} at ${application.job.companyName}`,
    html: `<p>Hi ${escapeHtml(application.candidate.name)},</p><p>You have been invited to an interview (<strong>${escapeHtml(round)}</strong>) for <strong>${escapeHtml(application.job.title)}</strong> on <strong>${escapeHtml(formattedDate)}</strong> (${escapeHtml(mode)}).</p>${meetingLink ? `<p>Meeting Link: <a href="${escapeHtml(meetingLink)}">${escapeHtml(meetingLink)}</a></p>` : ''}`,
  });

  res.status(201).json(new ApiResponse(201, { interview }, 'Interview scheduled successfully.'));
});

export const getMyInterviews = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'recruiter'
    ? { recruiter: req.user._id }
    : { candidate: req.user._id };

  const interviews = await Interview.find(filter)
    .populate('job', 'title companyName location')
    .populate('candidate', 'name email')
    .populate('recruiter', 'name email')
    .sort({ scheduledAt: 1 });

  res.status(200).json(new ApiResponse(200, { interviews }, 'Interviews fetched.'));
});

export const updateInterviewStatus = asyncHandler(async (req, res) => {
  const { status, feedback, scheduledAt } = req.body;
  const interview = await Interview.findOne({
    _id: req.params.id,
    recruiter: req.user._id,
  }).populate('job', 'title');

  if (!interview) throw new ApiError(404, 'Interview not found.');

  if (status) interview.status = status;
  if (feedback !== undefined) interview.feedback = feedback;
  if (scheduledAt) interview.scheduledAt = new Date(scheduledAt);
  await interview.save();

  await createNotification({
    recipient: interview.candidate,
    type: 'interview_updated',
    title: 'Interview Updated',
    message: `Your interview for ${interview.job.title} has been marked as ${interview.status}.`,
    link: '/candidate/interviews',
  });

  res.status(200).json(new ApiResponse(200, { interview }, 'Interview updated.'));
});
