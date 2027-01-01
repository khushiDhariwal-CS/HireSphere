import crypto from 'crypto';
import { User } from '../models/User.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { RecruiterProfile } from '../models/RecruiterProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateAccessToken } from '../utils/jwt.js';
import { sendPasswordResetEmail } from '../services/emailService.js';
import { env } from '../config/env.js';
import { disconnectUserSockets } from '../config/socket.js';
import { isAddressDeliveryEnabled } from '../config/mailer.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, companyName } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  if (role === 'candidate') {
    await CandidateProfile.create({ user: user._id });
  } else if (role === 'recruiter') {
    await RecruiterProfile.create({
      user: user._id,
      companyName: companyName || `${name}'s Company`,
    });
  }

  const token = generateAccessToken({ id: user._id, role: user.role, version: user.tokenVersion });

  const safeUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isSuspended: user.isSuspended,
  };

  res.status(201).json(
    new ApiResponse(201, { user: safeUser, token }, 'Account created successfully.')
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.isSuspended) {
    throw new ApiError(403, 'Your account has been suspended. Please contact an administrator.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateAccessToken({ id: user._id, role: user.role, version: user.tokenVersion });

  const safeUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isSuspended: user.isSuspended,
  };

  res.status(200).json(
    new ApiResponse(200, { user: safeUser, token }, 'Logged in successfully.')
  );
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, { user: req.user }, 'Session verified.'));
});

export const logout = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  disconnectUserSockets(req.user._id);
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
  });
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email }).select('+resetPasswordExpires');

  if (!user || !isAddressDeliveryEnabled(email)) {
    return res.status(200).json(
      new ApiResponse(200, null, 'If that email exists and email delivery is configured, a reset link will be sent.')
    );
  }

  // A reset requested in the past five minutes must not send another email or
  // invalidate the previous link. Keep the same generic reply for all addresses.
  if (user.resetPasswordExpires && user.resetPasswordExpires.getTime() > Date.now() + 25 * 60 * 1000) {
    return res.status(200).json(new ApiResponse(200, null, 'If that email exists and email delivery is configured, a reset link will be sent.'));
  }
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  const reserved = await User.updateOne(
    { _id: user._id, $or: [{ resetPasswordExpires: { $exists: false } }, { resetPasswordExpires: null },
      { resetPasswordExpires: { $lte: new Date(Date.now() + 25 * 60 * 1000) } }] },
    { $set: { resetPasswordToken: hashedToken, resetPasswordExpires: new Date(Date.now() + 30 * 60 * 1000) } });
  if (!reserved.modifiedCount) return res.status(200).json(new ApiResponse(200, null, 'If that email exists and email delivery is configured, a reset link will be sent.'));

  const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
  const delivery = await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    resetUrl,
  });
  if (!delivery.sent) {
    await User.updateOne({ _id: user._id, resetPasswordToken: hashedToken },
      { $unset: { resetPasswordToken: 1, resetPasswordExpires: 1 } });
  }

  res.status(200).json(
    new ApiResponse(
      200,
      null,
      'If that email exists and email delivery is configured, a reset link will be sent.'
    )
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired.');
  }

  user.password = password;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  disconnectUserSockets(user._id);
  res.status(200).json(new ApiResponse(200, null, 'Password reset successful. You can now log in.'));
});
