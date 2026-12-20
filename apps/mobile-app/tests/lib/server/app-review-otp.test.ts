/// <reference types="jest" />

import { getAppReviewOtpCode } from "../../../lib/server/app-review-otp";

describe("App Review OTP configuration", () => {
  const previous = {
    enabled: process.env.APP_REVIEW_OTP_ENABLED,
    attendee: process.env.APP_REVIEW_ATTENDEE_OTP,
    admin: process.env.APP_REVIEW_ADMIN_OTP,
  };

  afterAll(() => {
    if (previous.enabled === undefined)
      delete process.env.APP_REVIEW_OTP_ENABLED;
    else process.env.APP_REVIEW_OTP_ENABLED = previous.enabled;
    if (previous.attendee === undefined)
      delete process.env.APP_REVIEW_ATTENDEE_OTP;
    else process.env.APP_REVIEW_ATTENDEE_OTP = previous.attendee;
    if (previous.admin === undefined) delete process.env.APP_REVIEW_ADMIN_OTP;
    else process.env.APP_REVIEW_ADMIN_OTP = previous.admin;
  });

  beforeEach(() => {
    delete process.env.APP_REVIEW_OTP_ENABLED;
    delete process.env.APP_REVIEW_ATTENDEE_OTP;
    delete process.env.APP_REVIEW_ADMIN_OTP;
  });

  it("is disabled unless the server explicitly enables review OTPs", () => {
    process.env.APP_REVIEW_ATTENDEE_OTP = "112233";

    expect(getAppReviewOtpCode("apple-review@hashpass.tech")).toBeNull();
  });

  it.each([
    ["APPLE-REVIEW@HASHPASS.TECH", "112233", "112233"],
    ["apple-admin@hashpass.tech", "445566", "445566"],
  ])(
    "matches the configured code only for the dedicated account %s",
    (email, configured, expected) => {
      process.env.APP_REVIEW_OTP_ENABLED = "true";
      if (email.toLowerCase().startsWith("apple-review")) {
        process.env.APP_REVIEW_ATTENDEE_OTP = configured;
      } else {
        process.env.APP_REVIEW_ADMIN_OTP = configured;
      }

      expect(getAppReviewOtpCode(email)).toBe(expected);
      expect(getAppReviewOtpCode("other@hashpass.tech")).toBeNull();
    },
  );

  it("fails closed for malformed configured codes", () => {
    process.env.APP_REVIEW_OTP_ENABLED = "true";
    process.env.APP_REVIEW_ATTENDEE_OTP = "not-a-code";

    expect(getAppReviewOtpCode("apple-review@hashpass.tech")).toBeNull();
  });
});
