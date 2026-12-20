/// <reference types="jest" />

const mockGetSupabaseServerForRequest = jest.fn();
const mockVerifyUserToken = jest.fn();
const mockDatabaseQuery = jest.fn();
const mockHasDatabaseConnectionString = jest.fn();

jest.mock('@/lib/supabase-server', () => ({
  getSupabaseServerForRequest: (...args: unknown[]) => mockGetSupabaseServerForRequest(...args),
}));

jest.mock('@hashpass/auth', () => ({
  verifyUserToken: (...args: unknown[]) => mockVerifyUserToken(...args),
}));

jest.mock('@/lib/server/database-pool', () => ({
  getDatabasePool: () => ({ query: (...args: unknown[]) => mockDatabaseQuery(...args) }),
  hasDatabaseConnectionString: () => mockHasDatabaseConnectionString(),
}));

// Regression tests for a real bug found by code review, confirmed live
// against the deployed schema (packages/tools/scripts + a direct psql
// session): the account-deletion cleanup filtered `meetings` on a
// `user_id` column that doesn't exist on that table at all (the real,
// FK'd pair is host_id/attendee_id), so every deletion attempt silently
// matched zero rows -- caught by the existing try/catch, logged, and still
// reported overall success. meeting_requests only ever cleaned up the
// requester side (received requests, where the user is speaker_id, were
// left behind), and an entirely separate, unencrypted chat system
// (event_chat_messages / event_chat_direct_messages -- distinct from the
// end-to-end encrypted meeting_chat_messages) was never cleaned up at all
// despite the account-deletion disclosure promising complete deletion.
describe('/api/auth/delete-account cleanup coverage', () => {
  const deleteCalls: Array<{ table: string; column: string; value: string }> = [];
  let authenticatedUser: { id: string; email: string } | null = {
    id: 'user-1',
    email: 'ada@hashpass.tech',
  };
  let adminUsers: Array<{ id: string; email: string }> = [];

  const buildSupabaseMock = () => ({
    auth: {
      getUser: jest.fn(async () => ({
        data: { user: authenticatedUser },
      })),
      admin: {
        listUsers: jest.fn(async () => ({
          data: { users: adminUsers },
        })),
        deleteUser: jest.fn(async () => ({ error: null })),
      },
    },
    from: (table: string) => ({
      delete: () => ({
        eq: (column: string, value: string) => {
          deleteCalls.push({ table, column, value });
          return Promise.resolve({ error: null });
        },
      }),
    }),
  });

  let currentSupabase: ReturnType<typeof buildSupabaseMock>;

  beforeEach(() => {
    jest.resetModules();
    deleteCalls.length = 0;
    authenticatedUser = { id: 'user-1', email: 'ada@hashpass.tech' };
    adminUsers = [{ id: 'user-1', email: 'ada@hashpass.tech' }];
    mockGetSupabaseServerForRequest.mockReset();
    mockVerifyUserToken.mockReset();
    mockDatabaseQuery.mockReset().mockResolvedValue({ rows: [] });
    mockHasDatabaseConnectionString.mockReset().mockReturnValue(true);
    currentSupabase = buildSupabaseMock();
    mockGetSupabaseServerForRequest.mockReturnValue(currentSupabase);
  });

  const callDeleteAccount = async (body: unknown = { userId: 'user-1' }) => {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const { POST } = require('../../../app/api/auth/delete-account+api');
    return POST(
      new Request('https://api.hashpass.tech/api/auth/delete-account', {
        method: 'POST',
        headers: { authorization: 'Bearer token-1', 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
    );
  };

  const findCall = (table: string, column: string) =>
    deleteCalls.find((c) => c.table === table && c.column === column && c.value === 'user-1');

  it('deletes meetings by both host_id and attendee_id (the real FK columns) instead of the nonexistent user_id', async () => {
    const response = await callDeleteAccount();

    expect(response.status).toBe(200);
    expect(findCall('meetings', 'host_id')).toBeTruthy();
    expect(findCall('meetings', 'attendee_id')).toBeTruthy();
    expect(deleteCalls.some((c) => c.table === 'meetings' && c.column === 'user_id')).toBe(false);
  });

  it('deletes meeting_requests on both the requester and speaker side', async () => {
    await callDeleteAccount();

    expect(findCall('meeting_requests', 'requester_id')).toBeTruthy();
    expect(findCall('meeting_requests', 'speaker_id')).toBeTruthy();
  });

  it('cleans up event_chat_messages and both sides of event_chat_direct_messages', async () => {
    await callDeleteAccount();

    expect(findCall('event_chat_messages', 'sender_id')).toBeTruthy();
    expect(findCall('event_chat_direct_messages', 'sender_id')).toBeTruthy();
    expect(findCall('event_chat_direct_messages', 'recipient_id')).toBeTruthy();
  });

  it('still deletes the end-to-end encrypted meeting_chat_messages by sender as a defense-in-depth backstop', async () => {
    await callDeleteAccount();

    expect(findCall('meeting_chat_messages', 'sender_id')).toBeTruthy();
  });

  it('still deletes both sides of user_blocks (the pre-existing two-sided cleanup pattern this fix followed)', async () => {
    await callDeleteAccount();

    expect(findCall('user_blocks', 'blocker_user_id')).toBeTruthy();
    expect(findCall('user_blocks', 'blocked_user_id')).toBeTruthy();
  });

  it('deletes the real Supabase auth user and reports success', async () => {
    const response = await callDeleteAccount();

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(currentSupabase.auth.admin.deleteUser).toHaveBeenCalledWith('user-1');
  });

  it.each([
    ['Apple', 'apple-provider-user-id'],
    ['Google', 'google-provider-user-id'],
  ])('uses the verified Supabase account when the %s ID differs', async (_provider, providerUserId) => {
    authenticatedUser = { id: 'verified-supabase-user', email: 'ada@hashpass.tech' };
    currentSupabase = buildSupabaseMock();
    mockGetSupabaseServerForRequest.mockReturnValue(currentSupabase);

    const response = await callDeleteAccount({ userId: providerUserId });

    expect(response.status).toBe(200);
    expect(deleteCalls.some((call) => call.table === 'passes' && call.value === 'verified-supabase-user')).toBe(true);
    expect(deleteCalls.some((call) => call.value === providerUserId)).toBe(false);
    expect(currentSupabase.auth.admin.deleteUser).toHaveBeenCalledWith('verified-supabase-user');
    expect(mockDatabaseQuery).toHaveBeenCalledWith(
      'DELETE FROM public.ba_users WHERE lower(email) = lower($1)',
      ['ada@hashpass.tech']
    );
  });

  it('maps provider-routed sessions to a linked Supabase account by verified email', async () => {
    authenticatedUser = null;
    adminUsers = [{ id: 'linked-supabase-user', email: 'ada@hashpass.tech' }];
    currentSupabase = buildSupabaseMock();
    mockGetSupabaseServerForRequest.mockReturnValue(currentSupabase);
    mockVerifyUserToken.mockResolvedValue({
      user: { id: 'directus-user', email: 'ada@hashpass.tech' },
      error: null,
    });

    const response = await callDeleteAccount({ userId: 'untrusted-client-id' });

    expect(response.status).toBe(200);
    expect(deleteCalls.some((call) => call.table === 'passes' && call.value === 'linked-supabase-user')).toBe(true);
    expect(deleteCalls.some((call) => call.value === 'untrusted-client-id')).toBe(false);
    expect(currentSupabase.auth.admin.deleteUser).toHaveBeenCalledWith('linked-supabase-user');
  });

  it('reports linked OAuth account deletion failures before deleting the Supabase auth user', async () => {
    mockDatabaseQuery.mockRejectedValueOnce(new Error('database unavailable'));

    const response = await callDeleteAccount();

    expect(response.status).toBe(500);
    expect(currentSupabase.auth.admin.deleteUser).not.toHaveBeenCalled();
  });
});
