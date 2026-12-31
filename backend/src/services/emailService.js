import { escapeHtml } from '../utils/escapeHtml.js';
import { getMailer, isMailerConfigured } from '../config/mailer.js';
import { env } from '../config/env.js';

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!isMailerConfigured()) {
    console.log('Email delivery is not configured.');
    return { sent: false, fallback: true };
  }

  try {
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
    return { sent: false, error: error.message };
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
