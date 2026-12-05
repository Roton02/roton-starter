import nodemailer from 'nodemailer';
import config from '../../config';

// Credentials come from env only. Errors are re-thrown so callers can decide
// how to handle a failed send instead of silently losing the email.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: config.mail,
    pass: config.mail_password,
  },
});

export const sendEmail = async (to: string, html: string, subject: string) => {
  if (!config.mail) {
    throw new Error('MAIL is not configured');
  }

  return transporter.sendMail({
    from: config.mail,
    to,
    subject,
    html,
  });
};
