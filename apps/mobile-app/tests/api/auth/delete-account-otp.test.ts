/// <reference types="jest" />

const mockGetSupabaseServerForRequest = jest.fn();
const mockGetSupabaseServerEnv = jest.fn();
const mockCreateTransport = jest.fn();

jest.mock("@/lib/supabase-server", () => ({
  getSupabaseServerForRequest: (...args: unknown[]) =>
    mockGetSupabaseServerForRequest(...args),
  getSupabaseServerEnv: (...args: unknown[]) =>
    mockGetSupabaseServerEnv(...args),
}));

jest.mock("@/lib/server/sms-auth", () => ({
  createOtpCodeHash: ({ code }: { code: string }) => `hmac:${code}`,
  createSmsCode: () => "111222",
}));

jest.mock("nodemailer", () => ({
  __esModule: true,
  default: {
    createTransport: (...args: unknown[]) => mockCreateTransport(...args),
  },
}));

describe("account deletion review OTP", () => {
  const previous = {
    enabled: process.env.APP_REVIEW_OTP_ENABLED,
    attendee: process.env.APP_REVIEW_ATTENDEE_OTP,
    admin: process.env.APP_REVIEW_ADMIN_OTP,
    from: process.env.NODEMAILER_FROM,
    pass: process.env.NODEMAILER_PASS,
  };
  let inserted: Record<string, unknown> | undefined;
  const table: Record<string, any> = {};
  table.update = jest.fn(() => table);
  table.eq = jest.fn(() => table);
  table.insert = jest.fn(async (row: Record<string, unknown>) => {
    inserted = row;
    return { error: null };
  });

  beforeEach(() => {
    jest.resetModules();
    inserted = undefined;
    mockCreateTransport.mockReset();
    mockGetSupabaseServerEnv.mockReturnValue({
      supabaseServiceKey: "service-key",
    });
    mockGetSupabaseServerForRequest.mockReturnValue({
      from: jest.fn(() => table),
      rpc: jest.fn(async () => ({ data: null, error: null })),
    });
    process.env.APP_REVIEW_OTP_ENABLED = "true";
    process.env.APP_REVIEW_ATTENDEE_OTP = "112233";
    process.env.APP_REVIEW_ADMIN_OTP = "445566";
    delete process.env.NODEMAILER_FROM;
    delete process.env.NODEMAILER_PASS;
  });

  afterAll(() => {
    if (previous.enabled === undefined)
      delete process.env.APP_REVIEW_OTP_ENABLED;
    else process.env.APP_REVIEW_OTP_ENABLED = previous.enabled;
    if (previous.attendee === undefined)
      delete process.env.APP_REVIEW_ATTENDEE_OTP;
    else process.env.APP_REVIEW_ATTENDEE_OTP = previous.attendee;
    if (previous.admin === undefined) delete process.env.APP_REVIEW_ADMIN_OTP;
    else process.env.APP_REVIEW_ADMIN_OTP = previous.admin;
    if (previous.from === undefined) delete process.env.NODEMAILER_FROM;
    else process.env.NODEMAILER_FROM = previous.from;
    if (previous.pass === undefined) delete process.env.NODEMAILER_PASS;
    else process.env["NODEMAILER_PASS"] = previous.pass;
  });

  it.each([
    ["apple-review@hashpass.tech", "112233"],
    ["apple-admin@hashpass.tech", "445566"],
  ])(
    "allows %s to request the configured deletion code without SMTP",
    async (email, code) => {
      const { POST } = require("../../../app/api/auth/delete-account-otp+api");
      const response = await POST(
        new Request("https://api.hashpass.tech/api/auth/delete-account-otp", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email }),
        }),
      );

      expect(response.status).toBe(200);
      expect(inserted).toMatchObject({
        email,
        code_hmac: `hmac:${code}`,
        purpose: "account-delete",
        token_hash: "delete_account",
        used: false,
      });
      expect(mockCreateTransport).not.toHaveBeenCalled();
    },
  );
});
