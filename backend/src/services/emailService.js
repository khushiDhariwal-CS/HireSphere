import mongoose from 'mongoose';
import { escapeHtml } from '../utils/escapeHtml.js';
import { getMailer, isAddressDeliveryEnabled } from '../config/mailer.js';
import { env } from '../config/env.js';

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!isAddressDeliveryEnabled(to)) {
    console.log('Email delivery is not configured.');
    return { sent: false, fallback: true };
  }

  try {
    // Daily durable limit applies across all serverless instances.
    const day = new Date().toISOString().slice(0, 10);
    const reservation = await mongoose.connection.db.collection('email_demo_usage').findOneAndUpdate(
      { _id: day, count: { $lt: 5 } }, { $inc: { count: 1 }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true, returnDocument: 'after' });
    if (!reservation) return { sent: false, fallback: true };
    if (env.email.resendApiKey) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.email.resendApiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: env.smtp.from, to: [env.email.allowedRecipient], subject,
          html, text: text || html.replace(/<[^>]+>/g, '') }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) return { sent: false, error: 'Email provider rejected request.' };
      const result = await response.json();
      return { sent: true, messageId: result.id };
    }
    const transporter = getMailer();
    const info = await transporter.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text: text || html.replace(/<[^>]+>/g, ''),
      html,
    });
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email delivery failed.');
    return { sent: false, error: "Email delivery failed." };
  }
};

export const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  return sendEmail({
    to,
    subject: 'Reset your HireSphere AI password',
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <h2 style="color: #4f46e5; margin-bottom: 12px;">HireSphere AI</h2>
        <p>Hi ${escapeHtml(name || 'there')},</p>
        <p>We received a request to reset your password. Click the button below to choose a new password. This link expires in 30 minutes.</p>
        <p style="margin: 24px 0;">
          <a href="${escapeHtml(resetUrl)}" style="background: #4f46e5; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 13px; color: #64748b;">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};
