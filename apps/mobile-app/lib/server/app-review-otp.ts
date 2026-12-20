const ATTENDEE_EMAIL = "apple-review@hashpass.tech";
const ADMIN_EMAIL = "apple-admin@hashpass.tech";

/**
 * Return a fixed code only for the two dedicated App Review accounts.
 * Callers still persist and consume the normal keyed, one-time OTP challenge.
 */
export function getAppReviewOtpCode(email: string): string | null {
  if (process.env.APP_REVIEW_OTP_ENABLED !== "true") return null;

  const normalizedEmail = email.trim().toLowerCase();
  const configuredCode =
    normalizedEmail === ATTENDEE_EMAIL
      ? process.env.APP_REVIEW_ATTENDEE_OTP
      : normalizedEmail === ADMIN_EMAIL
        ? process.env.APP_REVIEW_ADMIN_OTP
        : undefined;
  const code = configuredCode?.trim();

  return code && /^\d{6}$/.test(code) ? code : null;
}
