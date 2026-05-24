import nodemailer from "nodemailer";
import { env } from "../config/env";
import { logger } from "../config/logger";

const transporter =
  env.SMTP_HOST && env.SMTP_USER
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT ?? 587,
        secure: false,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      })
    : null;

export const sendEmail = async (options: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> => {
  if (!transporter) {
    logger.warn(`Email not configured. Would send to ${options.to}: ${options.subject}`);
    if (env.NODE_ENV === "development") {
      logger.info(options.html);
    }
    return;
  }

  await transporter.sendMail({
    from: env.EMAIL_FROM ?? "noreply@interviewai.com",
    ...options,
  });
};

export const sendVerificationEmail = async (
  email: string,
  token: string
): Promise<void> => {
  const url = `${env.CLIENT_URL}/verify-email?token=${token}`;
  await sendEmail({
    to: email,
    subject: "Verify your InterviewAI account",
    html: `<p>Welcome to InterviewAI!</p><p><a href="${url}">Verify your email</a></p><p>Or use token: ${token}</p>`,
  });
};

export const sendPasswordResetEmail = async (
  email: string,
  token: string
): Promise<void> => {
  const url = `${env.CLIENT_URL}/reset-password?token=${token}`;
  await sendEmail({
    to: email,
    subject: "Reset your InterviewAI password",
    html: `<p>Reset your password:</p><p><a href="${url}">Reset password</a></p><p>Token expires in 1 hour.</p>`,
  });
};
