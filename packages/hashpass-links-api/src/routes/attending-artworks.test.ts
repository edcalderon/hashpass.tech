import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { SupabaseClient } from '@supabase/supabase-js';
import { handleRequest } from '../router';
import { resetAdminDbCache, setAdminDbForTesting } from '../server';
import { createFakeSupabaseClient } from '../test-utils/fake-supabase-client';
import { buildArtworkEmailMessage, getArtworkEmailCopy, resolveArtworkMailerConfig } from './attending-artworks';
import { setCaptchaValidatorForTesting } from './captcha';

const shareKey = 'artwork-token-' + 'a'.repeat(32);
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01, 0x02]);
const coreAppArtworkMigration = new URL('../../../../db/migrations/V190__move_event_artwork_urls_to_core_app.sql', import.meta.url);
const databaseProfiles = new URL('../../../../packages/tools/scripts/config/database-profiles.json', import.meta.url);

function useFakeDb() {
  const client = createFakeSupabaseClient();
  const tokenHash = createHash('sha256').update(shareKey).digest('hex');
  client._tables.set('attending_artwork_shares', new Map([[
    'share-1',
    {
      id: 'share-1',
      token_hash: tokenHash,
      object_path: 'share-1.png',
      event_slug: 'community',
      event_name: 'A Community Event',
      attendee_name: 'Alex Rivera',
      caption: 'A shareable event moment',
      event_url: 'https://hashpass.club/attendings',
      locale: 'en',
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 60_000).toISOString(),
    },
  ]]));
  client._storage.set('attending-artworks', new Map([['share-1.png', new Blob([PNG], { type: 'image/png' })]]));
  setAdminDbForTesting(client as unknown as SupabaseClient);
  process.env.PUBLIC_ARTWORK_SHARE_ORIGIN = 'https://hpass.id';
  return client;
}

test.afterEach(() => {
  setCaptchaValidatorForTesting(null);
  setAdminDbForTesting(null);
  resetAdminDbCache();
  delete process.env.PUBLIC_ARTWORK_SHARE_ORIGIN;
});

test('moves event artwork URLs to the core app in development and production databases', () => {
  const migration = readFileSync(coreAppArtworkMigration, 'utf8');
  const config = JSON.parse(readFileSync(databaseProfiles, 'utf8')) as {
    groups: Record<string, string[]>;
    profileGroups: Record<string, string[]>;
  };

  assert.ok(migration.includes("WHEN event_slug IN ('cbweek', 'cbweek2026') THEN 'https://hashpass.tech/attending/cbweek'"));
  assert.ok(migration.includes("'https://hashpass.tech/attending/' || event_slug"));
  assert.ok(
    migration.indexOf('DROP CONSTRAINT IF EXISTS attending_artwork_shares_check')
      < migration.indexOf('UPDATE public.attending_artwork_shares'),
  );
  assert.ok(
    migration.indexOf('DROP CONSTRAINT IF EXISTS attending_artwork_shares_event_url_check')
      < migration.indexOf('UPDATE public.attending_artwork_shares'),
  );
  assert.ok(migration.includes("expires_at = LEAST(expires_at, created_at + interval '90 days')"));
  assert.ok(config.groups['hashpass-auth-qr'].includes('db/migrations/V190__move_event_artwork_urls_to_core_app.sql'));
  assert.ok(config.profileGroups['core-development'].includes('hashpass-auth-qr'));
  assert.ok(config.profileGroups['core-production'].includes('hashpass-auth-qr'));
});

test('publishes CBWeek artwork with a public Links API share URL', async () => {
  const client = createFakeSupabaseClient();
  setAdminDbForTesting(client as unknown as SupabaseClient);
  setCaptchaValidatorForTesting(async () => true);

  const response = await handleRequest(new Request('https://hpass.id/api/v1/attending-artworks', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      captchaToken: 'solved-token',
      imageBase64: Buffer.from(PNG).toString('base64'),
      eventSlug: 'cbweek',
      eventName: 'Colombia Blockchain Week 2026',
      attendeeName: 'Alex Rivera',
      caption: 'See you in Medellín',
      eventUrl: 'https://hashpass.tech/attending/cbweek/',
    }),
  }));
  const body = await response.json() as { shareUrl: string; expiresAt: string };
  const savedShare = [...(client._tables.get('attending_artwork_shares')?.values() ?? [])][0];

  assert.equal(response.status, 201);
  assert.match(body.shareUrl, /^https:\/\/hpass\.id\/a\/[A-Za-z0-9_-]{40,64}$/);
  assert.equal(body.expiresAt, savedShare?.expires_at);
  assert.equal(
    Date.parse(String(savedShare?.expires_at)) - Date.parse(String(savedShare?.created_at)),
    90 * 24 * 60 * 60 * 1000,
  );
});

test('logs safe database diagnostics when artwork share insertion fails', async () => {
  const client = createFakeSupabaseClient();
  client.from = (() => ({
    insert: () => ({
      select: () => ({
        single: async () => ({
          error: {
            code: '23514',
            message: 'new row violates check constraint "attending_artwork_shares_event_url_check"',
            details: 'Alex Rivera: private caption',
          },
        }),
      }),
    }),
  })) as unknown as typeof client.from;
  setAdminDbForTesting(client as unknown as SupabaseClient);
  setCaptchaValidatorForTesting(async () => true);

  const logged: unknown[][] = [];
  const originalConsoleError = console.error;
  console.error = (...args: unknown[]) => { logged.push(args); };
  try {
    const response = await handleRequest(new Request('https://hpass.id/api/v1/attending-artworks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        captchaToken: 'solved-token',
        imageBase64: Buffer.from(PNG).toString('base64'),
        eventSlug: 'cbweek',
        eventName: 'Colombia Blockchain Week 2026',
        attendeeName: 'Alex Rivera',
        caption: 'See you in Medellín',
        eventUrl: 'https://hashpass.tech/attending/cbweek/',
      }),
    }));
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { message: 'Could not publish the artwork. Please try again.' });
  } finally {
    console.error = originalConsoleError;
  }

  assert.deepEqual(logged, [[
    'attending_artwork_publish_failed',
    { stage: 'database_insert', code: '23514', constraint: 'attending_artwork_shares_event_url_check' },
  ]]);
});

test('logs safe storage diagnostics when artwork upload fails', async () => {
  const client = createFakeSupabaseClient();
  client.storage.from = (() => ({
    upload: async () => ({ error: { name: 'StorageApiError', statusCode: '404', message: 'Bucket not found' } }),
  })) as unknown as typeof client.storage.from;
  setAdminDbForTesting(client as unknown as SupabaseClient);
  setCaptchaValidatorForTesting(async () => true);

  const logged: unknown[][] = [];
  const originalConsoleError = console.error;
  console.error = (...args: unknown[]) => { logged.push(args); };
  try {
    const response = await handleRequest(new Request('https://hpass.id/api/v1/attending-artworks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        captchaToken: 'solved-token',
        imageBase64: Buffer.from(PNG).toString('base64'),
        eventSlug: 'cbweek',
        eventName: 'Colombia Blockchain Week 2026',
        attendeeName: 'Alex Rivera',
        caption: 'See you in Medellín',
        eventUrl: 'https://hashpass.tech/attending/cbweek/',
      }),
    }));
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { message: 'Could not publish the artwork. Please try again.' });
  } finally {
    console.error = originalConsoleError;
  }

  assert.deepEqual(logged, [[
    'attending_artwork_publish_failed',
    { stage: 'storage_upload', name: 'StorageApiError', statusCode: '404' },
  ]]);
});

test('serves artwork bytes from the first-party image URL', async () => {
  useFakeDb();
  const response = await handleRequest(new Request(`https://hpass.id/a/${shareKey}/image`));

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.equal(response.headers.get('content-disposition'), 'inline; filename="hashpass-event-artwork.png"');
  assert.equal(response.headers.get('location'), null);
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), PNG);
});

test('advertises the first-party image URL in social metadata', async () => {
  useFakeDb();
  const response = await handleRequest(new Request(`https://hpass.id/a/${shareKey}`));
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, new RegExp(`og:image" content="https://hpass\\.id/a/${shareKey}/image`));
  assert.match(html, new RegExp(`twitter:image" content="https://hpass\\.id/a/${shareKey}/image`));
  assert.doesNotMatch(html, /supabase\.co/);
});

test('keeps tenant-event artwork images on the short-link origin', async () => {
  const client = useFakeDb();
  const share = client._tables.get('attending_artwork_shares')?.get('share-1');
  if (!share) throw new Error('Expected fake artwork share');
  Object.assign(share, {
    event_slug: 'bsl',
    event_name: 'Blockchain Summit Latam Colombia 2026',
    event_url: 'https://hashpass.tech/attending/bsl/',
  });

  const response = await handleRequest(new Request(`https://hpass.id/a/${shareKey}`));
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, new RegExp(`og:image" content="https://hpass\\.id/a/${shareKey}/image`));
  assert.match(html, new RegExp(`<img src="https://hpass\\.id/a/${shareKey}/image`));
  assert.doesNotMatch(html, /og:image\" content=\"https:\/\/bsl\.hashpass\.tech/);
});

test('renders localized artwork email previews with an inline PNG attachment', () => {
  const message = buildArtworkEmailMessage({
    attendeeName: 'Valentina',
    eventName: 'Blockchain Summit Latam Colombia 2026',
    shareUrl: 'https://hpass.id/a/token',
    imageUrl: 'https://hpass.id/a/token/image',
    image: Buffer.from(PNG),
    locale: 'es',
  });

  assert.match(message.subject, /Tu arte del evento está listo/);
  assert.match(message.text, /Descargar PNG: https:\/\/hpass\.id\/a\/token\/image/);
  assert.match(message.html, /src="cid:hashpass-event-artwork"/);
  assert.equal(message.attachments[0]?.contentDisposition, 'inline');
  assert.equal(message.attachments[0]?.cid, 'hashpass-event-artwork');
  assert.deepEqual(message.attachments[0]?.content, Buffer.from(PNG));
});

test('uses the updates mailbox when the primary SMTP sender is not configured', () => {
  const config = resolveArtworkMailerConfig({
    NODEMAILER_HOST_UPDATES: 'smtp.hostinger.com',
    NODEMAILER_PORT_UPDATES: '465',
    NODEMAILER_USER_UPDATES: 'updates@hashpass.tech',
    NODEMAILER_PASS_UPDATES: 'x'.repeat(12),
    NODEMAILER_FROM_UPDATES: 'updates@hashpass.tech',
  });

  assert.deepEqual(config, {
    host: 'smtp.hostinger.com',
    port: '465',
    user: 'updates@hashpass.tech',
    pass: 'x'.repeat(12),
    from: 'updates@hashpass.tech',
    suffix: '_UPDATES',
  });
  assert.equal(getArtworkEmailCopy('en', 'Joe', 'BSL').openLabel, 'Open your artwork');
});
