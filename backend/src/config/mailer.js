import nodemailer from 'nodemailer';
import { env } from './env.js';

let transporter = null;

export const isMailerConfigured = () =>
  Boolean(env.email.allowedRecipient && (env.email.resendApiKey || (env.smtp.host && env.smtp.user && env.smtp.pass)));

export const isAddressDeliveryEnabled = address => isMailerConfigured() &&
  typeof address === 'string' && address.trim().toLowerCase() === env.email.allowedRecipient;

export const getMailer = () => {
  if (!isMailerConfigured() || !env.smtp.host || !env.smtp.user || !env.smtp.pass) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      requireTLS: env.smtp.port !== 465,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
};
