import nodemailer from 'nodemailer';
import { consoleOrigin } from './config';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}

function createTransporter() {
  const env = process.env;
  if (!env.NODEMAILER_FROM?.trim() || !env.NODEMAILER_PASS?.trim()) return null;
  const host = env.NODEMAILER_HOST?.trim() || 'smtp.sendgrid.net';
  const port = Number.parseInt(env.NODEMAILER_PORT?.trim() || '587', 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  const secure = port === 465;
  return {
    from: `HASHPASS <${env.NODEMAILER_FROM.trim()}>`,
    transport: nodemailer.createTransport({
      host,
      port,
      secure,
      requireTLS: !secure,
      auth: {
        user: env.NODEMAILER_USER?.trim() || 'apikey',
        pass: env.NODEMAILER_PASS,
      },
      tls: { rejectUnauthorized: true },
    }),
  };
}

export async function sendProjectPasswordResetEmail(email: string, token: string): Promise<boolean> {
  const config = createTransporter();
  if (!config) return false;

  try {
    const actionUrl = new URL('/reset-password', consoleOrigin());
    actionUrl.hash = new URLSearchParams({ token }).toString();
    const safeUrl = escapeHtml(actionUrl.toString());
    await config.transport.sendMail({
      from: config.from,
      to: email,
      subject: 'Reset your Inference Console password',
      text: [
        'Use this one-time link to reset your Inference Console password.',
        actionUrl.toString(),
        'The link expires in 30 minutes. If you did not request it, you can ignore this message.',
      ].join('\n\n'),
      html: `<p>Use this one-time link to reset your Inference Console password.</p><p><a href="${safeUrl}">Reset password</a></p><p>The link expires in 30 minutes. If you did not request it, you can ignore this message.</p>`,
    });
    return true;
  } catch {
    return false;
  }
}
