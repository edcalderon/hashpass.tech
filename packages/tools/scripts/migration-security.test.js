const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../../..');
const migrationPath = path.join(root, 'db/migrations/V011__secure_upcoming_bsl_pass_provisioning.sql');
const hardenedPassBackendMigrationPath = path.join(
  root,
  'db/migrations/V067__harden_pass_backend_contract.sql',
);
const hardenedPassProvisioningMigrationPath = path.join(
  root,
  'db/migrations/V070__harden_default_pass_provisioning.sql',
);
const meetingLifecycleMigrationPath = path.join(
  root,
  'db/migrations/V018__event_scoped_meeting_rpc_contract.sql',
);
const meetingLimitsMigrationPath = path.join(
  root,
  'db/migrations/V019__event_scoped_meeting_limits_and_duration_guard.sql',
);
const eventCatalogMigrationPath = path.join(
  root,
  'db/migrations/V020__seed_canonical_bsl_2026_event_catalog.sql',
);
const passAccessMigrationPath = path.join(
  root,
  'db/migrations/V021__repair_bsl_pass_access_and_backfill.sql',
);
const agendaTypesMigrationPath = path.join(
  root,
  'db/migrations/V024__expand_event_agenda_types.sql',
);
const meetingIdentityMigrationPath = path.join(
  root,
  'db/migrations/V025__fix_meeting_identity_type_casts.sql',
);
const speakerIdentityMigrationPath = path.join(
  root,
  'db/migrations/V026__fix_speaker_identity_type_casts.sql',
);
const speakerSlugMigrationPath = path.join(
  root,
  'db/migrations/V027__support_speaker_slugs_in_meeting_rpc.sql',
);
const speakerIdentityClaimsMigrationPath = path.join(
  root,
  'db/migrations/V028__claim_speaker_profiles_on_verified_signup.sql',
);
const speakerIdentityClaimsFollowUpMigrationPath = path.join(
  root,
  'db/migrations/V029__harden_speaker_identity_claims.sql',
);
const passClaimCodeMigrationPath = path.join(
  root,
  'db/migrations/V030__add_secure_pass_claim_codes.sql',
);
const eventPassTierDefaultIssuanceMigrationPath = path.join(
  root,
  'db/migrations/V037__apply_event_tiers_to_default_passes.sql',
);
const meetingPassConsumptionMigrationPath = path.join(
  root,
  'db/migrations/V038__consume_pass_entitlements_for_meeting_requests.sql',
);
const passNumberBackfillMigrationPath = path.join(
  root,
  'db/migrations/V039__backfill_missing_pass_numbers.sql',
);
const eventAdminScopeAndSlotMigrationPath = path.join(
  root,
  'db/migrations/V040__fix_event_admin_scope_and_slot_overloads.sql',
);
const adminPassAndUserListingMigrationPath = path.join(
  root,
  'db/migrations/V041__admin_pass_and_user_listing.sql',
);
const adminPassCursorMigrationPath = path.join(
  root,
  'db/migrations/V140__fix_admin_pass_cursor_type.sql',
);
const eventChatReactionsMigrationPath = path.join(
  root,
  'db/migrations/V141__event_chat_reactions.sql',
);
const passUpgradeRequestsMigrationPath = path.join(
  root,
  'db/migrations/V142__pass_upgrade_requests.sql',
);
const meetingChatRealtimeMigrationPath = path.join(
  root,
  'db/migrations/V054__meeting_chat_realtime_and_participant_profiles.sql',
);
const meetingChatApiBoundaryMigrationPath = path.join(
  root,
  'db/migrations/V161__authenticate_meeting_chat_api_access.sql',
);
const eventAuthAlliesMigrationPath = path.join(
  root,
  'db/migrations/V083__event_auth_allies.sql',
);
const legacyDirectusRlsMigrationPath = path.join(
  root,
  'db/migrations/V063__enable_rls_on_legacy_directus_tables.sql',
);
const deadTableCleanupMigrationPath = path.join(
  root,
  'db/migrations/V064__drop_dead_matchmaking_and_orphaned_tables.sql',
);
const meetingChatPolicyRepairMigrationPath = path.join(
  root,
  'db/migrations/V066__restore_meeting_chat_messages_policies.sql',
);
const adminMatchmakingAndEmailAuditMigrationPath = path.join(
  root,
  'db/migrations/V055__admin_matchmaking_and_email_audit.sql',
);
const adminEmailDeliveryTemplateMigrationPath = path.join(
  root,
  'db/migrations/V056__admin_email_delivery_template.sql',
);
const adminEventScopedAttendeesMigrationPath = path.join(
  root,
  'db/migrations/V057__admin_event_scoped_attendees.sql',
);
const targetBslBootstrapPath = path.join(
  root,
  'packages/tools/scripts/sql/target-bsl-bootstrap.sql',
);
const profilePath = path.join(__dirname, 'config/database-profiles.json');
const migrationRunnerPath = path.join(__dirname, 'migrate-tenant-db.mjs');
const eventScopedSpeakersMigrationPath = path.join(
  root,
  'db/migrations/V107__scope_legacy_speakers_by_event.sql',
);
const eventScopedSpeakerAdminMigrationPath = path.join(
  root,
  'db/migrations/V108__enforce_event_scoped_speaker_admin_roles.sql',
);
const backendQrAndExternalTicketClaimsMigrationPath = path.join(
  root,
  'db/migrations/V145__backend_qr_and_external_ticket_claims.sql',
);
const passTransferQrHardeningMigrationPath = path.join(
  root,
  'db/migrations/V146__harden_pass_transfer_qr_revocation.sql',
);
const passEntitlementTransitionsMigrationPath = path.join(
  root,
  'db/migrations/V147__harden_pass_entitlement_transitions.sql',
);
const adminPassStatusEnumMigrationPath = path.join(
  root,
  'db/migrations/V169__cast_admin_pass_status_enum.sql',
);
const adminPassStatusColumnTypeMigrationPath = path.join(
  root,
  'db/migrations/V170__match_admin_pass_status_column_type.sql',
);
const passQrOwnerBindingMigrationPath = path.join(
  root,
  'db/migrations/V148__bind_pass_qr_issuance_to_owner.sql',
);
const externalTicketClaimFingerprintMigrationPath = path.join(
  root,
  'db/migrations/V149__harden_external_ticket_claim_fingerprints.sql',
);
const passQrOwnerBoundCallerMigrationPath = path.join(
  root,
  'db/migrations/V150__update_pass_qr_owner_bound_callers.sql',
);
const pendingTicketQrProofMigrationPath = path.join(
  root,
  'db/migrations/V151__attach_qr_proof_to_pending_ticket_claims.sql',
);
const externalTicketOwnershipMigrationPath = path.join(
  root,
  'db/migrations/V152__external_ticket_ownership_and_reports.sql',
);

describe('setup and PIN migration plan', () => {
  it('runs the setup/PIN schema before the dependent SMS auth migrations', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const authMigrations = config.groups.auth;

    expect(authMigrations).toEqual(expect.arrayContaining([
      'db/migrations/V128__user_setup_and_pin.sql',
      'db/migrations/V129__secure_sms_authenticators.sql',
      'db/migrations/V130__atomic_otp_consumption.sql',
      'db/migrations/V131__retire_legacy_plaintext_otp_storage.sql',
    ]));
    expect(authMigrations.indexOf('db/migrations/V128__user_setup_and_pin.sql'))
      .toBeLessThan(authMigrations.indexOf('db/migrations/V129__secure_sms_authenticators.sql'));
  });
});

describe('admin notification migration plan', () => {
  it('registers app notifications and campaign approvals for both core databases', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const expected = [
      'db/migrations/V171__admin_in_app_push_notifications.sql',
      'db/migrations/V172__marketing_campaign_approval_queue.sql',
      'db/migrations/V173__scheduled_expiring_admin_notifications.sql',
      'db/migrations/V174__notification_visibility_windows.sql',
    ];

    expect(config.groups['admin-notifications']).toEqual(expected);
    expect(config.defaultGroups).not.toContain('admin-notifications');
    expect(config.profileGroups['core-development']).toContain('admin-notifications');
    expect(config.profileGroups['core-production']).toContain('admin-notifications');
    expect(config.profiles).not.toHaveProperty('bsl-development');
  });
});

describe('event-scoped speaker administration migrations', () => {
  it('ships speaker schema and role enforcement migrations after the Better Auth V106 migration', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(fs.existsSync(eventScopedSpeakersMigrationPath)).toBe(true);
    expect(fs.existsSync(eventScopedSpeakerAdminMigrationPath)).toBe(true);
    expect(config.groups['event-scoped-speakers']).toEqual([
      'db/migrations/V107__scope_legacy_speakers_by_event.sql',
      'db/migrations/V108__enforce_event_scoped_speaker_admin_roles.sql',
    ]);
    expect(config.defaultGroups).not.toContain('event-scoped-speakers');
    expect(
      Object.entries(config.profileGroups)
        .filter(([, groups]) => groups.includes('event-scoped-speakers'))
        .map(([profile]) => profile)
        .sort(),
    ).toEqual(['core-development', 'core-production']);
  });

  it('only reconciles agenda rows owned by the active programme source', () => {
    const migration = fs.readFileSync(eventScopedSpeakersMigrationPath, 'utf8');

    expect(migration).toMatch(/ALTER TABLE public\.event_agenda\s+ADD COLUMN IF NOT EXISTS source_id text/i);
    expect(migration).toMatch(/\(id, event_id, source_id,[\s\S]*?\)\s+SELECT x\.id, p_event_id, p_source_id/i);
    expect(migration).toMatch(/agenda\.event_id = p_event_id[\s\S]*?agenda\.source_id = p_source_id[\s\S]*?NOT EXISTS/i);
  });

  it('matches every speaker role read and mutation to the authorized event', () => {
    const migration = fs.readFileSync(eventScopedSpeakerAdminMigrationPath, 'utf8');

    expect(migration).toMatch(/FROM public\.bsl_speakers[\s\S]*WHERE id::text = p_speaker_id[\s\S]*AND event_id = p_event_id[\s\S]*FOR UPDATE/i);
    expect(migration).toMatch(/UPDATE public\.bsl_speakers[\s\S]*WHERE id::text = p_speaker_id[\s\S]*AND event_id = p_event_id/gi);
    expect(migration).toMatch(/FROM public\.bsl_speakers[\s\S]*WHERE id::text = p_speaker_id[\s\S]*AND event_id = p_event_id/i);
  });
});

describe('Better Auth MCP OAuth migration plan', () => {
  it('assigns the OAuth migration only to dedicated Better Auth profiles', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const migration = 'db/migrations/V106__better_auth_mcp_oauth.sql';
    const migrationGroups = Object.entries(config.groups).filter(([, migrations]) =>
      migrations.includes(migration),
    );

    expect(migrationGroups).toHaveLength(1);

    const [groupName] = migrationGroups[0];
    expect(config.defaultGroups).not.toContain(groupName);
    expect(
      Object.entries(config.profileGroups)
        .filter(([, groups]) => groups.includes(groupName))
        .map(([profileName]) => profileName)
        .sort(),
    ).toEqual(['better-auth-development', 'better-auth-production']);
  });

  it('isolates Better Auth database URLs from the shared core profiles', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect({
      'better-auth-development': config.profiles['better-auth-development']?.databaseUrlEnv,
      'better-auth-production': config.profiles['better-auth-production']?.databaseUrlEnv,
      'core-development': config.profiles['core-development'].databaseUrlEnv,
      'core-production': config.profiles['core-production'].databaseUrlEnv,
    }).toEqual({
      'better-auth-development': [
        'BETTER_AUTH_DATABASE_URL_DEV',
        'BETTER_AUTH_DATABASE_URL',
        'SUPABASE_DB_URL_DEV',
        'DATABASE_URL_DEV',
        'DEV_DB_URL',
        'SUPABASE_DB_URL',
        'DATABASE_URL',
      ],
      'better-auth-production': [
        'BETTER_AUTH_DATABASE_URL_PROD',
        'BETTER_AUTH_DATABASE_URL',
        'SUPABASE_DB_URL_PROD',
        'DATABASE_URL_PROD',
        'PROD_DB_URL',
        'SUPABASE_DB_URL',
        'DATABASE_URL',
      ],
      'core-development': [
        'SUPABASE_DB_URL_DEV',
        'DATABASE_URL_DEV',
        'DEV_DB_URL',
      ],
      'core-production': [
        'SUPABASE_DB_URL_PROD',
        'DATABASE_URL_PROD',
        'PROD_DB_URL',
      ],
    });

    expect(config.profiles['core-development'].databaseUrlEnv).not.toEqual(
      expect.arrayContaining([expect.stringMatching(/^BETTER_AUTH_DATABASE_URL/)]),
    );
    expect(config.profiles['core-production'].databaseUrlEnv).not.toEqual(
      expect.arrayContaining([expect.stringMatching(/^BETTER_AUTH_DATABASE_URL/)]),
    );
  });

  it('replaces tenant defaults with the isolated Better Auth migration plan', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const runner = fs.readFileSync(migrationRunnerPath, 'utf8');
    expect(config.profiles['better-auth-development']?.inheritDefaultGroups).toBe(false);
    expect(config.profiles['better-auth-production']?.inheritDefaultGroups).toBe(false);
    expect(runner).toMatch(
      /profile\.inheritDefaultGroups\s*===\s*false\s*\?\s*\[\]\s*:\s*config\.defaultGroups/,
    );
  });
});

describe('Better Auth account identity integrity migration plan', () => {
  it('deduplicates same-owner identities and enforces the provider/account key', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const migration = 'db/migrations/V136__dedupe_better_auth_account_identities.sql';
    const migrationGroups = Object.entries(config.groups).filter(([, migrations]) =>
      migrations.includes(migration),
    );

    expect(migrationGroups).toHaveLength(1);

    const [groupName] = migrationGroups[0];
    expect(config.defaultGroups).not.toContain(groupName);
    expect(
      Object.entries(config.profileGroups)
        .filter(([, groups]) => groups.includes(groupName))
        .map(([profileName]) => profileName)
        .sort(),
    ).toEqual(['better-auth-development', 'better-auth-production']);

    const sql = fs.readFileSync(
      path.join(root, migration),
      'utf8',
    );
    expect(sql).toMatch(/count\(DISTINCT "userId"\) > 1/i);
    expect(sql).toMatch(/row_number\(\) OVER/i);
    expect(sql).toMatch(/CREATE UNIQUE INDEX IF NOT EXISTS account_provider_account_id_key/i);
  });
});

describe('upcoming BSL pass provisioning migration', () => {
  it('uses UUID-compatible IDs and keeps privileged minting out of public RPC access', () => {
    const migration = fs.readFileSync(migrationPath, 'utf8');

    expect(migration).toContain("v_pass_id := gen_random_uuid()::text");
    expect(migration).toMatch(/REVOKE ALL ON FUNCTION public\.create_default_pass\(text, text, text\)\s+FROM PUBLIC, anon, authenticated, service_role/);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.create_default_pass\(text, text, text\)\s+TO authenticated/);
    expect(migration).toContain("auth.uid()::text <> p_user_id");
    expect(migration).toContain("p_pass_type <> 'general'");
    expect(migration).toContain('create_upcoming_bsl_general_pass_for_user');
  });

  it('ships the pass migrations through the default tenant migration command', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    expect(config.defaultGroups).toContain('upcoming-bsl-passes');
  });

  it('uses configured event tiers for trigger and self-service default passes', () => {
    const migration = fs.readFileSync(eventPassTierDefaultIssuanceMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.create_upcoming_bsl_general_pass_for_user/i);
    expect(migration).toMatch(/FROM public\.event_pass_tiers[\s\S]*event_id = p_event_id[\s\S]*pass_type = 'general'/i);
    expect(migration).toMatch(/v_tier\.max_meeting_requests/i);
    expect(migration).toMatch(/v_tier\.max_boost_amount/i);
    expect(migration).not.toMatch(/get_pass_type_limits/i);
    expect(config.groups['event-pass-tiers']).toContain(
      'db/migrations/V037__apply_event_tiers_to_default_passes.sql',
    );
  });

  it('backfills legacy blank pass numbers through the default tenant migration plan', () => {
    const migration = fs.readFileSync(passNumberBackfillMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/UPDATE public\.passes/i);
    expect(migration).toMatch(/NULLIF\(btrim\(COALESCE\(pass_number, ''\)\), ''\) IS NULL/i);
    expect(migration).toMatch(/BSL-' \|\| upper\(COALESCE\(pass_type::text, 'general'\)\)/i);
    expect(config.groups['event-pass-tiers']).toContain(
      'db/migrations/V039__backfill_missing_pass_numbers.sql',
    );
  });

  it('keeps pass access type-safe and re-backfills every confirmed user', () => {
    const migration = fs.readFileSync(passAccessMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/DROP POLICY IF EXISTS passes_select_own ON public\.passes/i);
    expect(migration).toMatch(/user_id::text\s*=\s*COALESCE\(auth\.uid\(\)::text,\s*public\.get_current_user_id\(\)::text\)/i);
    expect(migration).toContain("'chile2026'");
    expect(migration).toContain("'colombia2026'");
    expect(migration).toContain('create_upcoming_bsl_general_pass_for_user');
    expect(config.groups['upcoming-bsl-passes']).toContain(
      'db/migrations/V021__repair_bsl_pass_access_and_backfill.sql',
    );
  });
});

describe('event chat migration plan', () => {
  it('ships the event chat tables and reply throttle through the default tenant migration command', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('event-chat');
    expect(config.groups['event-chat']).toEqual(expect.arrayContaining([
      'db/migrations/V071__event_global_chat.sql',
      'db/migrations/V072__event_chat_realtime_signal.sql',
      'db/migrations/V073__event_chat_room_registry.sql',
      'db/migrations/V074__event_chat_presence.sql',
      'db/migrations/V075__event_chat_reply_throttle.sql',
    ]));
  });

  it('ships reactions with server-only access and keeps the migration portable across pass id types', () => {
    const migration = fs.readFileSync(eventChatReactionsMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.groups['event-chat']).toContain(
      'db/migrations/V141__event_chat_reactions.sql',
    );
    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.event_chat_message_reactions/i);
    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.event_chat_direct_message_reactions/i);
    expect(migration).toMatch(/REVOKE ALL ON TABLE public\.event_chat_message_reactions FROM anon, authenticated/i);
    expect(migration).toMatch(/GRANT ALL ON TABLE public\.event_chat_direct_message_reactions TO service_role/i);
  });
});

describe('event auth allies migration plan', () => {
  it('ships per-event authentication settings through every tenant profile', () => {
    const migration = fs.readFileSync(eventAuthAlliesMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('event-auth-allies');
    expect(config.groups['event-auth-allies']).toContain(
      'db/migrations/V083__event_auth_allies.sql',
    );
    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.event_auth_allies/i);
    expect(migration).toMatch(/ENABLE ROW LEVEL SECURITY/i);
  });
});

describe('admin pass management migration contract', () => {
  it('ships the admin RPCs through the default tenant migration command with compatible numeric fields and all pass statuses', () => {
    const migration = fs.readFileSync(adminPassAndUserListingMigrationPath, 'utf8');
    const cursorMigration = fs.readFileSync(adminPassCursorMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('admin-pass-management');
    expect(config.groups['admin-pass-management']).toContain(
      'db/migrations/V041__admin_pass_and_user_listing.sql',
    );
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.admin_list_event_passes/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.admin_search_active_users/i);
    expect(migration).toMatch(/max_boost_amount numeric, used_boost_amount numeric/i);
    expect(migration).toMatch(/p\.max_boost_amount::numeric, p\.used_boost_amount::numeric/i);
    expect(migration).not.toMatch(/WHERE p\.event_id = p_event_id AND p\.status/i);
    expect(config.groups['admin-pass-management']).toContain(
      'db/migrations/V140__fix_admin_pass_cursor_type.sql',
    );
    expect(cursorMigration).toMatch(/pc\.id::text = p_cursor/i);
  });

  it('ships the pass-upgrade request ledger through the default tenant migration command', () => {
    const migration = fs.readFileSync(passUpgradeRequestsMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.groups['admin-pass-management']).toContain(
      'db/migrations/V142__pass_upgrade_requests.sql',
    );
    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.pass_upgrade_requests/i);
    expect(migration).toMatch(/pass_id text NOT NULL/i);
    expect(migration).toMatch(/current_pass_type = 'general' AND requested_pass_type = 'business'/i);
    expect(migration).toMatch(/REVOKE ALL ON public\.pass_upgrade_requests FROM PUBLIC, anon, authenticated/i);
    expect(migration).toMatch(/GRANT ALL ON public\.pass_upgrade_requests TO service_role/i);
  });
});

describe('admin matchmaking and email campaign migration contract', () => {
  it('ships the audit tables, template column, and event-scoped attendee resolver through the default tenant migration command', () => {
    const auditMigration = fs.readFileSync(adminMatchmakingAndEmailAuditMigrationPath, 'utf8');
    const templateMigration = fs.readFileSync(adminEmailDeliveryTemplateMigrationPath, 'utf8');
    const attendeesMigration = fs.readFileSync(adminEventScopedAttendeesMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('admin-matchmaking-communications');
    expect(config.groups['admin-matchmaking-communications']).toEqual([
      'db/migrations/V055__admin_matchmaking_and_email_audit.sql',
      'db/migrations/V056__admin_email_delivery_template.sql',
      'db/migrations/V057__admin_event_scoped_attendees.sql',
    ]);

    expect(auditMigration).toMatch(/CREATE TABLE IF NOT EXISTS public\.admin_email_deliveries/i);
    expect(auditMigration).toMatch(/CREATE TABLE IF NOT EXISTS public\.admin_matchmaking_runs/i);
    expect(templateMigration).toMatch(/ADD COLUMN IF NOT EXISTS template text NOT NULL DEFAULT 'branded'/i);

    // Resolves attendees through the passes table (real event membership),
    // not a platform-wide user search — see admin_search_active_users above,
    // which intentionally stays unscoped for its other (global search) callers.
    expect(attendeesMigration).toMatch(/CREATE OR REPLACE FUNCTION public\.admin_list_event_attendees/i);
    expect(attendeesMigration).toMatch(/FROM public\.passes p\s*\n\s*WHERE p\.event_id = p_event_id/i);
    expect(attendeesMigration).toMatch(/has_event_admin_access/i);
  });
});

describe('marketing activity migration contract', () => {
  it('ships the activity RPC through the marketing campaign group', () => {
    const migration = fs.readFileSync(
      path.join(root, 'db/migrations/V133__marketing_activity_snapshots.sql'),
      'utf8',
    );
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.groups['marketing-campaigns']).toContain(
      'db/migrations/V133__marketing_activity_snapshots.sql',
    );
    expect(migration).toMatch(/CREATE FUNCTION public\.record_marketing_activity/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.record_marketing_activity/i);
    expect(config.groups['marketing-campaigns']).toContain(
      'db/migrations/V134__contact_identity_modes.sql',
    );
    const identityMigration = fs.readFileSync(
      path.join(root, 'db/migrations/V134__contact_identity_modes.sql'),
      'utf8',
    );
    expect(identityMigration).toMatch(/ADD COLUMN IF NOT EXISTS identity_mode text/i);
    expect(identityMigration).toMatch(/A claimed speaker profile is required/i);
    expect(identityMigration).toMatch(/AS avatar_url/i);
    expect(config.groups['marketing-campaigns']).toContain(
      'db/migrations/V135__contact_profile_avatars.sql',
    );
    expect(fs.readFileSync(path.join(root, 'db/migrations/V135__contact_profile_avatars.sql'), 'utf8')).toMatch(
      /CREATE OR REPLACE VIEW public\.contact_network_profiles/i,
    );
  });
});

describe('event-scoped meeting lifecycle migration contract', () => {
  it('adds event-aware request creation and availability RPCs', () => {
    const migration = fs.readFileSync(meetingLifecycleMigrationPath, 'utf8');

    expect(migration).toMatch(/insert_meeting_request[\s\S]*p_event_id/i);
    expect(migration).toMatch(/get_speaker_available_slots[\s\S]*p_event_id/i);
    expect(migration).toMatch(/event_id[\s\S]*p_event_id/i);
  });

  it('ships all lifecycle migrations through the default tenant migration command', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.groups['meeting-lifecycle']).toEqual([
      'db/migrations/V017__harden_meeting_request_lifecycle.sql',
      'db/migrations/V018__event_scoped_meeting_rpc_contract.sql',
      'db/migrations/V019__event_scoped_meeting_limits_and_duration_guard.sql',
      'db/migrations/V025__fix_meeting_identity_type_casts.sql',
      'db/migrations/V026__fix_speaker_identity_type_casts.sql',
      'db/migrations/V027__support_speaker_slugs_in_meeting_rpc.sql',
      'db/migrations/V032__align_meeting_request_foreign_keys_with_auth.sql',
      'db/migrations/V034__align_notifications_with_auth_identities.sql',
      'db/migrations/V038__consume_pass_entitlements_for_meeting_requests.sql',
      'db/migrations/V040__fix_event_admin_scope_and_slot_overloads.sql',
      'db/migrations/V043__meeting_slot_conflict_resolution.sql',
      'db/migrations/V044__default_free_speaker_slots.sql',
      'db/migrations/V045__drop_stale_meeting_lifecycle_overloads.sql',
      'db/migrations/V046__fix_meeting_identity_fk_targets.sql',
      'db/migrations/V047__fix_agenda_status_confirmed_value.sql',
      'db/migrations/V048__fix_speaker_id_type_comparison.sql',
      'db/migrations/V049__drop_dead_accepted_status_literal.sql',
      'db/migrations/V050__resolve_agenda_status_registry_id.sql',
      'db/migrations/V051__fix_meetings_speaker_id_write_type_divergence.sql',
      'db/migrations/V052__notification_levels_and_critical_delivery.sql',
      'db/migrations/V095__enable_notification_realtime.sql',
      'db/migrations/V117__repair_event_meeting_limits_and_reset.sql',
      'db/migrations/V118__ensure_event_scoped_meeting_request_column.sql',
      'db/migrations/V119__repair_enum_safe_meeting_request_eligibility.sql',
      'db/migrations/V120__repair_legacy_user_block_compatibility.sql',
      'db/migrations/V121__fix_meeting_limit_reset_column_scope.sql',
    ]);
  });

  it('keeps BSL hub administrators authorized for their tour events and exposes one slot RPC signature', () => {
    const migration = fs.readFileSync(eventAdminScopeAndSlotMigrationPath, 'utf8');

    expect(migration).toMatch(/metadata\s*->>\s*'hubEventId'/i);
    expect(migration).toMatch(/DROP FUNCTION IF EXISTS public\.get_speaker_available_slots\(text, date, integer\)/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.get_speaker_available_slots\([\s\S]*p_event_id text DEFAULT NULL/i);
  });

  it('consumes the event pass when a meeting request is sent', () => {
    const migration = fs.readFileSync(meetingPassConsumptionMigrationPath, 'utf8');

    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.insert_meeting_request/i);
    expect(migration).toMatch(/p\.event_id = v_event_id/i);
    expect(migration).toMatch(/used_meeting_requests = COALESCE\(p\.used_meeting_requests, 0\) \+ 1/i);
    expect(migration).toMatch(/used_boost_amount = COALESCE\(p\.used_boost_amount, 0\)/i);
    expect(migration).toMatch(/v_pass\.max_meeting_requests, 0\) - COALESCE\(v_pass\.used_meeting_requests, 0\)/i);
    expect(migration).not.toMatch(/status NOT IN \('cancelled', 'expired'\)/i);
  });

  it('casts UUID pass owners before comparing text RPC parameters', () => {
    const migration = fs.readFileSync(meetingIdentityMigrationPath, 'utf8');
    const speakerMigration = fs.readFileSync(speakerIdentityMigrationPath, 'utf8');

    expect(migration).toMatch(/p\.user_id::text\s*=\s*p_user_id/);
    expect(migration).toMatch(/user_id::text\s*=\s*p_user_id/);
    expect(speakerMigration).toMatch(/s\.id::text\s*=\s*p_id/);
    expect(speakerMigration).toMatch(/ub\.speaker_id::text\s*=\s*v_speaker\.id/);
    expect(fs.readFileSync(speakerSlugMigrationPath, 'utf8')).toMatch(/to_jsonb\(s\)->>'slug'/);
  });

  it('makes meeting request counts explicitly event-scoped for PostgREST RPC calls', () => {
    const bootstrap = fs.readFileSync(targetBslBootstrapPath, 'utf8');
    const functionMatch = bootstrap.match(
      /CREATE OR REPLACE FUNCTION public\.get_user_meeting_request_counts\(([\s\S]*?)\$\$;/,
    );

    expect(functionMatch).not.toBeNull();
    expect(functionMatch[0]).toMatch(/p_event_id\s+text/i);
    expect(functionMatch[0]).not.toMatch(/current_setting\('app\.event_id'/i);
  });

  it('guards persisted meeting durations even outside the API boundary', () => {
    const migration = fs.readFileSync(meetingLimitsMigrationPath, 'utf8');

    expect(migration).toMatch(/p_event_id\s+text/i);
    expect(migration).toMatch(/duration_minutes BETWEEN 5 AND 30/i);
  });
});

describe('encrypted meeting chat realtime contract', () => {
  it('publishes chat messages and provides participants’ public profile avatars', () => {
    const migration = fs.readFileSync(meetingChatRealtimeMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('meeting-chat-e2e');
    expect(config.groups['meeting-chat-e2e']).toContain(
      'db/migrations/V054__meeting_chat_realtime_and_participant_profiles.sql',
    );
    expect(config.groups['meeting-chat-e2e']).toContain(
      'db/migrations/V066__restore_meeting_chat_messages_policies.sql',
    );
    expect(config.groups['meeting-chat-e2e']).toContain(
      'db/migrations/V160__preserve_meeting_chat_participant_profiles.sql',
    );
    expect(config.groups['meeting-chat-e2e']).not.toContain(
      'db/migrations/V161__authenticate_meeting_chat_api_access.sql',
    );
    expect(migration).toMatch(/ALTER PUBLICATION supabase_realtime ADD TABLE public\.meeting_chat_messages/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.get_meeting_chat_participant/i);
    expect(migration).toMatch(/profile\.avatar_url/i);
    expect(migration).toMatch(/speaker\.imageurl/i);
  });

  it('limits chat SECURITY DEFINER RPCs to the authenticated API and rejects key rotation', () => {
    const migration = fs.readFileSync(meetingChatApiBoundaryMigrationPath, 'utf8');

    expect(migration).toMatch(/REVOKE ALL PRIVILEGES ON TABLE public\.meeting_chat_messages, public\.chat_last_seen, public\.user_chat_keys\s+FROM PUBLIC, anon, authenticated/i);
    expect(migration).toMatch(/GRANT ALL PRIVILEGES ON TABLE public\.meeting_chat_messages, public\.chat_last_seen, public\.user_chat_keys\s+TO service_role/i);
    expect(migration).toMatch(/REVOKE EXECUTE ON FUNCTION public\.get_meeting_chat_messages\(uuid, uuid\)\s+FROM PUBLIC, anon, authenticated/i);
    expect(migration).toMatch(/REVOKE EXECUTE ON FUNCTION public\.send_meeting_chat_message\(uuid, uuid, text, text, text\)\s+FROM PUBLIC, anon, authenticated/i);
    expect(migration).toMatch(/REVOKE EXECUTE ON FUNCTION public\.get_meeting_chat_participant\(uuid, uuid\)\s+FROM PUBLIC, anon, authenticated/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.get_meeting_chat_messages\(uuid, uuid\)\s+TO service_role/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.get_meeting_chat_participant\(uuid, uuid\)\s+TO service_role/i);
    expect(migration).toMatch(/coalesce\(auth\.role\(\), ''\) <> 'service_role'/i);
    expect(migration).toMatch(/WHERE public\.user_chat_keys\.public_key = EXCLUDED\.public_key/i);
    expect(migration).toMatch(/key_already_registered/i);
    expect(migration).not.toMatch(/encrypted_private_key_backup\s*=\s*NULL/i);
  });

  it('runs chat API hardening after optional key-backup schema and tolerates profiles without it', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const migration = fs.readFileSync(meetingChatApiBoundaryMigrationPath, 'utf8');
    const securityMigration = 'db/migrations/V161__authenticate_meeting_chat_api_access.sql';

    expect(config.defaultGroups).not.toContain('meeting-chat-api-security');
    expect(config.groups['meeting-chat-api-security']).toEqual([
      securityMigration,
      'db/migrations/V162__explicit_meeting_chat_key_reset.sql',
    ]);
    for (const profileName of ['core-development', 'core-production']) {
      const groups = config.profileGroups[profileName];
      expect(groups.indexOf('meeting-chat-api-security')).toBeGreaterThan(groups.indexOf('chat-key-backup'));
    }

    expect(migration).toMatch(/FOREACH v_function IN ARRAY ARRAY\[/i);
    expect(migration).toMatch(/IF to_regprocedure\(v_function\) IS NOT NULL THEN/i);
    expect(migration).toMatch(/REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION %s TO service_role/i);
  });

  it('preserves speaker profile data when participant fallback queries find no user row', () => {
    const migration = fs.readFileSync(
      path.join(root, 'db/migrations/V160__preserve_meeting_chat_participant_profiles.sql'),
      'utf8',
    );

    expect(migration.match(/IF FOUND THEN/gi)).toHaveLength(2);
    expect(migration).toMatch(/IF FOUND THEN\s+v_name := COALESCE\(v_name, v_profile_name\)/i);
    expect(migration).toMatch(/v_avatar_url := COALESCE\(v_avatar_url, v_profile_avatar_url\)/i);
  });

  it('ships chat policy repair through the default tenant migration command', () => {
    const migration = fs.readFileSync(meetingChatPolicyRepairMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('meeting-chat-e2e');
    expect(config.groups['meeting-chat-e2e']).toContain(
      'db/migrations/V066__restore_meeting_chat_messages_policies.sql',
    );
    expect(migration).toMatch(/ALTER TABLE public\.meeting_chat_messages ADD COLUMN IF NOT EXISTS/i);
    expect(migration).toMatch(/CREATE POLICY meeting_chat_messages_select_participant/i);
    expect(migration).toMatch(/CREATE POLICY meeting_chat_messages_insert_participant/i);
  });
});

describe('legacy table hardening and tenant cleanup migration contract', () => {
  it('guards missing directus legacy tables and ships via default tenant migrations', () => {
    const migration = fs.readFileSync(legacyDirectusRlsMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('rls-hardening');
    expect(config.groups['rls-hardening']).toContain(
      'db/migrations/V063__enable_rls_on_legacy_directus_tables.sql',
    );
    expect(migration).toMatch(/FOREACH tbl IN ARRAY legacy_tables/i);
    expect(migration).toMatch(/EXECUTE format\('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY'/i);
    expect(migration).toMatch(/information_schema\.tables/i);
  });

  it('ships dead table cleanup through the default tenant migration command', () => {
    const migration = fs.readFileSync(deadTableCleanupMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('tenant-schema-cleanup');
    expect(config.groups['tenant-schema-cleanup']).toContain(
      'db/migrations/V064__drop_dead_matchmaking_and_orphaned_tables.sql',
    );
    expect(migration).toMatch(/DROP TABLE IF EXISTS public\.chat_messages CASCADE/i);
    expect(migration).toMatch(/DROP TABLE IF EXISTS public\.user_transactions CASCADE/i);
  });
});

describe('canonical BSL 2026 event catalog migration contract', () => {
  it('upserts complete metadata for every active 2026 tour stop', () => {
    const migration = fs.readFileSync(eventCatalogMigrationPath, 'utf8');

    for (const eventId of ['peru2026', 'chile2026', 'colombia2026']) {
      expect(migration).toContain(`'${eventId}'`);
    }
    expect(migration).toMatch(/ON CONFLICT \(id\) DO UPDATE/i);
    expect(migration).toMatch(/America\/Lima/);
    expect(migration).toMatch(/America\/Santiago/);
    expect(migration).toMatch(/America\/Bogota/);
  });

  it('ships the canonical event catalog to each tenant database profile', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('event-catalog');
    expect(config.groups['event-catalog']).toContain(
      'db/migrations/V020__seed_canonical_bsl_2026_event_catalog.sql',
    );
    expect(config.profiles['core-development'].databaseUrlEnv).toContain('SUPABASE_DB_URL_DEV');
  });

  it('ships the agenda type constraint migration through the default tenant migration command', () => {
    const migration = fs.readFileSync(agendaTypesMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/registration/);
    expect(migration).toMatch(/meal/);
    expect(config.defaultGroups).toContain('event-catalog');
    expect(config.groups['event-catalog']).toContain(
      'db/migrations/V024__expand_event_agenda_types.sql',
    );
  });
});

describe('development demo migration plan', () => {
  it('runs demo event bootstrap only for core development', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.profileGroups['core-development']).toContain('demo-event-bootstrap');
    expect(config.profileGroups['core-production'] || []).not.toContain('demo-event-bootstrap');
    expect(config.groups['demo-event-bootstrap']).toEqual([
      'db/migrations/V076__add_event_demo_mode_flag.sql',
      'db/migrations/V077__provision_criptolatinfest_general_pass.sql',
      'db/migrations/V078__align_dev_bsl_speakers_legacy_columns.sql',
      'db/migrations/V085__provision_cbw2026_event_and_retire_criptolatinfest_passes.sql',
      'db/migrations/V087__rename_cbw2026_to_cbweek2026.sql',
      'db/migrations/V088__provision_demo_event_courtesy_general_passes.sql',
      'db/migrations/V089__seed_cbweek2026_demo_programme.sql',
      'db/migrations/V090__align_cbweek_demo_agenda_speaker_ids.sql',
      'db/migrations/V091__add_cbweek_past_edition_speaker_references.sql',
      'db/migrations/V092__provision_cbweek_general_passes.sql',
      'db/migrations/V093__verified_event_account_grants.sql',
      'db/migrations/V094__backfill_cbweek_passes_after_event_bootstrap.sql',
      'db/migrations/V096__enable_cbweek_chat_and_speaker_order.sql',
    ]);
  });
});

describe('chat key backup migration plan', () => {
  it('applies the chat key backup schema to both core environments', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.profileGroups['core-development']).toContain('chat-key-backup');
    expect(config.profileGroups['core-production']).toContain('chat-key-backup');
    expect(config.groups['chat-key-backup']).toContain(
      'db/migrations/V075__chat_key_backup_restore.sql',
    );
  });
});

describe('verified speaker identity claim migration contract', () => {
  it('claims a preconfigured speaker only after verified signup and applies only preapproved event roles', () => {
    const migration = fs.existsSync(speakerIdentityClaimsMigrationPath)
      ? fs.readFileSync(speakerIdentityClaimsMigrationPath, 'utf8')
      : '';
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.speaker_identity_claims/i);
    expect(migration).toMatch(/UPDATE public\.bsl_speakers[\s\S]*SET user_id = p_user_id/i);
    expect(migration).toMatch(/INSERT INTO public\.event_roles[\s\S]*ON CONFLICT \(event_id, user_id, role\) DO NOTHING/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.configure_speaker_identity_claim/i);
    expect(migration).toMatch(/Only a super admin may preconfigure event_admin/i);
    expect(migration).toMatch(/CREATE TRIGGER trg_claim_speaker_profile_on_verified_signup/i);
    expect(config.defaultGroups).not.toContain('bsl-speaker-identity-claims');
    expect(config.groups['speaker-identity-claims']).toContain(
      'db/migrations/V028__claim_speaker_profiles_on_verified_signup.sql',
    );
    expect(config.groups['bsl-speaker-identity-claims']).toContain(
      'db/migrations/V111__publish_speaker_profiles_and_claim_requests.sql',
    );
    expect(config.groups['bsl-speaker-identity-claims']).toContain(
      'db/migrations/V115__repair_speaker_claim_review_policy.sql',
    );
    expect(config.groups['bsl-speaker-identity-claims']).toContain(
      'db/migrations/V132__speaker_claim_email_verification.sql',
    );
  });

  it('requires verified email ownership, reports completed claims, and releases claims before auth deletion', () => {
    const migration = fs.existsSync(speakerIdentityClaimsFollowUpMigrationPath)
      ? fs.readFileSync(speakerIdentityClaimsFollowUpMigrationPath, 'utf8')
      : '';
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/NEW\.email_confirmed_at IS NULL/i);
    expect(migration).not.toMatch(/NEW\.confirmed_at IS NULL/i);
    expect(migration).toMatch(/email_confirmed_at IS NOT NULL/i);
    expect(migration).not.toMatch(/email_confirmed_at IS NOT NULL OR confirmed_at IS NOT NULL/i);
    expect(migration).toMatch(/SELECT status[\s\S]*INTO v_claim_status[\s\S]*speaker_identity_claims/i);
    expect(migration).toMatch(/jsonb_build_object\([\s\S]*'status', v_claim_status/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.release_speaker_identity_claim_before_auth_user_delete/i);
    expect(migration).toMatch(/BEFORE DELETE ON auth\.users/i);
    expect(migration).toMatch(/SET status = 'unclaimed',[\s\S]*claimed_user_id = NULL,[\s\S]*claimed_at = NULL/i);
    expect(config.groups['speaker-identity-claims']).toContain(
      'db/migrations/V029__harden_speaker_identity_claims.sql',
    );
  });

  it('lets event admins manage an existing speaker account assignment through an audited RPC', () => {
    const migrationPath = path.join(root, 'db/migrations/V033__enable_event_admin_speaker_role_management.sql');
    const migration = fs.readFileSync(migrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.admin_manage_speaker_role/i);
    expect(migration).toMatch(/has_event_admin_access\(p_actor_user_id, p_event_id, false\)/i);
    expect(migration).toMatch(/FROM auth\.users/i);
    expect(migration).toMatch(/UPDATE public\.bsl_speakers[\s\S]*SET user_id = v_target_user_id/i);
    expect(migration).toMatch(/INSERT INTO public\.admin_action_log/i);
    expect(migration).toMatch(/p_action NOT IN \('grant', 'revoke', 'activate', 'deactivate'\)/i);
    expect(config.groups['speaker-identity-claims']).toContain(
      'db/migrations/V033__enable_event_admin_speaker_role_management.sql',
    );
  });
});

describe('pass claim-code migration contract', () => {
  it('redeems hashed courtesy codes atomically for the authenticated pass holder', () => {
    const migration = fs.existsSync(passClaimCodeMigrationPath)
      ? fs.readFileSync(passClaimCodeMigrationPath, 'utf8')
      : '';
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.pass_claim_codes/i);
    expect(migration).toMatch(/code_hash text NOT NULL UNIQUE/i);
    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.pass_code_claims/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.claim_event_pass_code/i);
    expect(migration).toMatch(/auth\.uid\(\) IS NULL/i);
    expect(migration).toMatch(/FOR UPDATE/i);
    expect(migration).toMatch(/max_claims/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.claim_event_pass_code\(text\) TO authenticated/i);
    expect(config.groups['upcoming-bsl-passes']).toContain(
      'db/migrations/V030__add_secure_pass_claim_codes.sql',
    );
  });
});

describe('backend-only pass contract migration', () => {
  it('adds the event-aware pass schema and keeps default creation behind the API', () => {
    const migration = fs.readFileSync(hardenedPassBackendMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/ALTER TABLE public\.passes ADD COLUMN IF NOT EXISTS pass_type/i);
    expect(migration).toMatch(/p_event_id text DEFAULT 'colombia2026'/i);
    expect(migration).toMatch(/REVOKE ALL ON FUNCTION public\.create_default_pass\(text, text, text\)[\s\S]*authenticated/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.create_default_pass\(text, text, text\) TO service_role/i);
    expect(config.groups['upcoming-bsl-passes']).toContain(
      'db/migrations/V067__harden_pass_backend_contract.sql',
    );
    expect(config.groups['upcoming-bsl-passes']).toContain(
      'db/migrations/V068__fix_uuid_pass_id_creation.sql',
    );
    expect(config.groups['upcoming-bsl-passes']).toContain(
      'db/migrations/V069__fix_legacy_pass_number_type.sql',
    );
  });

  it('keeps the generated pass id UUID-typed for the canonical passes table', () => {
    const migration = fs.readFileSync(hardenedPassBackendMigrationPath, 'utf8');

    expect(migration).toMatch(/v_pass_id\s+uuid;/i);
    expect(migration).toMatch(/v_pass_id\s*:=\s*gen_random_uuid\(\);/i);
    expect(migration).toMatch(/RETURNING id::text INTO v_return_id/i);
    expect(migration).toMatch(/v_pass_number_type/i);
    expect(migration).toMatch(/SET pass_number = \$1 WHERE id::text = \$2/i);
  });

  it('serializes provisioning and inserts text pass numbers before NOT NULL checks', () => {
    const migration = fs.readFileSync(hardenedPassProvisioningMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(migration).toMatch(/pg_advisory_xact_lock/i);
    expect(migration).toMatch(/hashtextextended\('hashpass:pass:/i);
    expect(migration).toMatch(/IF v_pass_number_type IN \('text', 'character varying'\)/i);
    expect(migration).toMatch(/id, user_id, event_id, pass_type, status, pass_number/i);
    expect(migration).toMatch(/RETURNING id::text/i);
    expect(config.groups['upcoming-bsl-passes']).toContain(
      'db/migrations/V070__harden_default_pass_provisioning.sql',
    );
  });
});

describe('backend QR and original ticket claim migration', () => {
  it('keeps QR data and external ticket claims behind the service-role API', () => {
    const migration = fs.readFileSync(backendQrAndExternalTicketClaimsMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.defaultGroups).toContain('qr-system');
    expect(config.groups['qr-system']).toContain(
      'db/migrations/V145__backend_qr_and_external_ticket_claims.sql',
    );
    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.qr_codes/i);
    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.qr_scan_logs/i);
    expect(migration).toMatch(/REVOKE ALL ON TABLE public\.qr_codes FROM PUBLIC, anon, authenticated/i);
    expect(migration).toMatch(/GRANT ALL ON TABLE public\.qr_codes TO service_role/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.validate_and_use_qr/i);
    expect(migration).toMatch(/FOR UPDATE/i);
    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.external_ticket_claims/i);
    expect(migration).toMatch(/external_ticket_claim_qr_key/i);
    expect(migration).toMatch(/external_ticket_claim_code_key/i);
    expect(migration).toMatch(/REVOKE ALL ON FUNCTION public\.submit_external_ticket_claim[\s\S]*authenticated/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.review_external_ticket_claim[\s\S]*service_role/i);
  });
});

describe('pass transfer QR hardening migration', () => {
  it('expires stale transfers and revokes active QR codes during an ownership change', () => {
    const migration = fs.readFileSync(passTransferQrHardeningMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.groups['admin-pass-management']).toContain(
      'db/migrations/V146__harden_pass_transfer_qr_revocation.sql',
    );
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.complete_pass_transfer/i);
    expect(migration).toMatch(/transfer_row\.expires_at <= now\(\)[\s\S]*?status = 'expired'/i);
    expect(migration).toMatch(/UPDATE public\.qr_codes[\s\S]*?status = 'revoked'/i);
    expect(migration).toMatch(/revoked_reason = 'Pass ownership transferred'/i);
    expect(migration).toMatch(/WHERE pass_id = transfer_row\.pass_id[\s\S]*?AND status = 'active'/i);
  });
});

describe('pass entitlement transition hardening migration', () => {
  it('updates existing claimants and cancels recipient-conflicting transfers', () => {
    const migration = fs.readFileSync(passEntitlementTransitionsMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.groups['admin-pass-management']).toContain(
      'db/migrations/V147__harden_pass_entitlement_transitions.sql',
    );
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.review_external_ticket_claim/i);
    expect(migration).toMatch(/WHERE user_id::text = v_claim\.claimant_user_id::text[\s\S]*?event_id = v_claim\.event_id[\s\S]*?FOR UPDATE/i);
    expect(migration).toMatch(/'update', v_claim\.claimant_user_id, v_existing_pass_id, v_type/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.complete_pass_transfer/i);
    expect(migration).toMatch(/WHERE user_id::text = transfer_row\.recipient_user_id[\s\S]*?event_id = transfer_row\.event_id[\s\S]*?FOR UPDATE/i);
    expect(migration).toMatch(/status = 'cancelled'/i);
    expect(migration).toMatch(/EXCEPTION WHEN unique_violation/i);
  });
});

describe('admin pass status enum cast migration', () => {
  it('ships the admin pass update fix and casts text before coalescing with the enum', () => {
    const migration = fs.readFileSync(adminPassStatusEnumMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['admin-pass-management'];

    expect(group).toContain('db/migrations/V169__cast_admin_pass_status_enum.sql');
    expect(group.indexOf('db/migrations/V169__cast_admin_pass_status_enum.sql'))
      .toBeGreaterThan(group.indexOf('db/migrations/V168__event_scoped_ticket_claim_notifications.sql'));
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.admin_mutate_event_pass/i);
    expect(migration).toMatch(/status\s*=\s*COALESCE\(p_status::public\.pass_status,\s*status\)/i);
    expect(migration).not.toMatch(/status\s*=\s*COALESCE\(p_status,\s*status\)/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.admin_mutate_event_pass[\s\S]*TO service_role/i);
  });
});

describe('admin pass status column type compatibility migration', () => {
  it('casts status using the actual passes.status type for text and enum schemas', () => {
    const migration = fs.readFileSync(adminPassStatusColumnTypeMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['admin-pass-management'];

    expect(group).toContain('db/migrations/V170__match_admin_pass_status_column_type.sql');
    expect(group.indexOf('db/migrations/V170__match_admin_pass_status_column_type.sql'))
      .toBeGreaterThan(group.indexOf('db/migrations/V169__cast_admin_pass_status_enum.sql'));
    expect(migration).toMatch(/SELECT format\('%I\.%I',\s*status_namespace\.nspname,\s*status_type\.typname\)/i);
    expect(migration).toMatch(/FROM pg_attribute[\s\S]*JOIN pg_type[\s\S]*JOIN pg_namespace/i);
    expect(migration).toMatch(/status\s*=\s*COALESCE\(\$2::%s,\s*status\)/i);
    expect(migration).not.toMatch(/status\s*=\s*COALESCE\(p_status::public\.pass_status/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.admin_mutate_event_pass[\s\S]*TO service_role/i);
  });
});

describe('pass QR issuance owner binding migration', () => {
  const migration = fs.readFileSync(passQrOwnerBindingMigrationPath, 'utf8');

  it('is registered after the entitlement transition migration', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['admin-pass-management'];

    expect(group.indexOf('db/migrations/V148__bind_pass_qr_issuance_to_owner.sql'))
      .toBeGreaterThan(group.indexOf('db/migrations/V147__harden_pass_entitlement_transitions.sql'));
  });

  it('drops the unbound signature and requires the authorized owner', () => {
    expect(migration).toMatch(/DROP FUNCTION IF EXISTS public\.generate_pass_qr\(text, integer, integer\)/i);
    expect(migration).toMatch(/p_expected_owner_id text,/i);
    expect(migration).toMatch(/The authorized pass owner is required/i);
  });

  it('checks ownership under a lock that conflicts with the transfer lock', () => {
    expect(migration).toMatch(/AND p\.status = 'active'\s+FOR SHARE/i);
    expect(migration).toMatch(/v_pass\.user_id::text <> btrim\(p_expected_owner_id\)[\s\S]*?ERRCODE = '55000'/i);
    expect(migration.indexOf('FOR SHARE')).toBeLessThan(migration.indexOf('INSERT INTO public.qr_codes'));
  });

  it('keeps issuance service-role only', () => {
    expect(migration).toMatch(/REVOKE ALL ON FUNCTION public\.generate_pass_qr\(text, text, integer, integer\)\s+FROM PUBLIC, anon, authenticated/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.generate_pass_qr\(text, text, integer, integer\)\s+TO service_role/i);
  });
});

describe('external ticket claim fingerprint hardening migration', () => {
  it('uses the pgcrypto extension explicitly and ships with the QR claim schema', () => {
    const migration = fs.readFileSync(externalTicketClaimFingerprintMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

    expect(config.groups['qr-system']).toContain(
      'db/migrations/V149__harden_external_ticket_claim_fingerprints.sql',
    );
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.submit_external_ticket_claim/i);
    expect(migration).toMatch(/encode\(extensions\.digest\(v_code, 'sha256'\), 'hex'\)/i);
    expect(migration).toMatch(/SET search_path = public, pg_temp/i);
    expect(migration).toMatch(/GRANT EXECUTE ON FUNCTION public\.submit_external_ticket_claim[\s\S]*?TO service_role/i);
  });
});

describe('pass QR owner-bound caller migration', () => {
  it('updates automatic issuance and backfill helpers after V148', () => {
    const migration = fs.readFileSync(passQrOwnerBoundCallerMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['admin-pass-management'];

    expect(group.indexOf('db/migrations/V150__update_pass_qr_owner_bound_callers.sql'))
      .toBeGreaterThan(group.indexOf('db/migrations/V148__bind_pass_qr_issuance_to_owner.sql'));
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.auto_generate_pass_qr\(\)/i);
    expect(migration).toMatch(/generate_pass_qr\(NEW\.id::text, NEW\.user_id::text, 30, 1\)/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION public\.update_existing_passes_with_qr\(\)/i);
    expect(migration).toMatch(/generate_pass_qr\(v_pass\.id::text, v_pass\.user_id::text, 30, 1\)/i);
    expect(migration).toMatch(/qr\.pass_id = p\.id::text/i);
  });
});

describe('pending ticket QR proof migration', () => {
  it('upgrades an owner-owned pending manual claim without allowing QR reuse', () => {
    const migration = fs.readFileSync(pendingTicketQrProofMigrationPath, 'utf8');
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['qr-system'];

    expect(group.indexOf('db/migrations/V151__attach_qr_proof_to_pending_ticket_claims.sql'))
      .toBeGreaterThan(group.indexOf('db/migrations/V149__harden_external_ticket_claim_fingerprints.sql'));
    expect(migration).toMatch(/source_qr_digest LIKE 'manual:%'/i);
    expect(migration).toMatch(/v_claim\.status = 'pending'/i);
    expect(migration).toMatch(/SET source_qr_digest = v_digest,[\s\S]*?source_qr_payload = coalesce\(p_source_qr_payload/i);
    expect(migration).toMatch(/source_qr_digest = v_digest[\s\S]*?id <> v_claim\.id/i);
    expect(migration).toMatch(/RAISE EXCEPTION 'This original ticket has already been claimed' USING ERRCODE = '23505'/i);
  });
});

describe('external ticket ownership and report migration', () => {
  const migration = fs.readFileSync(externalTicketOwnershipMigrationPath, 'utf8');

  it('ships after V151 and keeps one active owner per ticket', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['qr-system'];

    expect(group.indexOf('db/migrations/V152__external_ticket_ownership_and_reports.sql'))
      .toBeGreaterThan(group.indexOf('db/migrations/V151__attach_qr_proof_to_pending_ticket_claims.sql'));
    expect(migration).toMatch(/CREATE UNIQUE INDEX external_ticket_claim_code_key[\s\S]*?WHERE revoked_at IS NULL/i);
    expect(migration).toMatch(/CREATE UNIQUE INDEX external_ticket_claim_qr_key[\s\S]*?WHERE revoked_at IS NULL/i);
    expect(migration).toMatch(/revoked_at IS NULL/i);
  });

  it('keeps report storage and functions service-role only', () => {
    expect(migration).toMatch(/ALTER TABLE public\.external_ticket_reports ENABLE ROW LEVEL SECURITY/i);
    for (const fn of ['submit_external_ticket_claim', 'report_external_ticket', 'resolve_external_ticket_report']) {
      expect(migration).toMatch(new RegExp(`CREATE OR REPLACE FUNCTION public\\.${fn}`, 'i'));
      expect(migration).toMatch(new RegExp(`REVOKE ALL ON FUNCTION public\\.${fn}[\\s\\S]*?FROM PUBLIC, anon, authenticated`, 'i'));
      expect(migration).toMatch(new RegExp(`GRANT EXECUTE ON FUNCTION public\\.${fn}[\\s\\S]*?TO service_role`, 'i'));
    }
    expect(migration.match(/SET search_path = public, pg_temp/gi)?.length).toBeGreaterThanOrEqual(3);
  });

  it('revokes the claim, suspends passes and revokes QR codes on a confirmed report', () => {
    expect(migration).toMatch(/status = 'rejected'[\s\S]*?revoked_at/i);
    expect(migration).toMatch(/'suspended'/i);
    expect(migration).toMatch(/'revoked'/i);
  });
});

describe('restricted inference service API migration', () => {
  it('applies partner approval and API key fingerprint schema to both core environments after V192', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['inference-relay-domain'];
    const migration = fs.readFileSync(path.join(root, 'db/migrations/V193__inference_service_api.sql'), 'utf8');

    expect(config.profileGroups['core-development']).toContain('inference-relay-domain');
    expect(config.profileGroups['core-production']).toContain('inference-relay-domain');
    expect(group.indexOf('db/migrations/V193__inference_service_api.sql'))
      .toBeGreaterThan(group.indexOf('db/migrations/V192__inference_relay_domain.sql'));
    expect(migration).toMatch(/partner_approval_reference text/i);
    expect(migration).toMatch(/partner_approved_by_user_id uuid/i);
    expect(migration).toMatch(/api_key_fingerprint text/i);
    expect(migration).toMatch(/CREATE UNIQUE INDEX inference_internal_virtual_keys_api_fingerprint_idx/i);
  });
});

describe('inference CI smoke workflow identity migration', () => {
  it('registers the workflow actor schema after V193 for both core environments', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['inference-relay-domain'];
    const migration = fs.readFileSync(path.join(root, 'db/migrations/V194__inference_ci_smoke_identity.sql'), 'utf8');

    expect(config.profileGroups['core-development']).toContain('inference-relay-domain');
    expect(config.profileGroups['core-production']).toContain('inference-relay-domain');
    expect(group.indexOf('db/migrations/V194__inference_ci_smoke_identity.sql'))
      .toBeGreaterThan(group.indexOf('db/migrations/V193__inference_service_api.sql'));
    expect(migration).toMatch(/ADD COLUMN actor_workflow text/i);
    expect(migration).toMatch(/ADD COLUMN terms_review_recorded_by_workflow text/i);
    expect(migration).toMatch(/actor_user_id IS NULL[\s\S]*?actor_workflow = 'github-actions:hashpass-tech\/hashpass\.tech:/i);
    expect(migration).toMatch(/terms_reviewed_by_user_id IS NULL[\s\S]*?terms_review_recorded_by_workflow = 'github-actions:hashpass-tech\/hashpass\.tech:/i);
    expect(migration).toMatch(/GRANT SELECT, INSERT ON inference_relay\.audit_events TO inference_relay_console/i);
  });
});

describe('inference project account migrations', () => {
  it('applies project-account, MCP registration, and recovery schema to both core environments in order', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['inference-relay-domain'];
    const migrations = [
      'db/migrations/V195__inference_project_accounts.sql',
      'db/migrations/V196__inference_mcp_client_registration_limits.sql',
      'db/migrations/V197__inference_project_account_recovery.sql',
    ];

    expect(config.profileGroups['core-development']).toContain('inference-relay-domain');
    expect(config.profileGroups['core-production']).toContain('inference-relay-domain');
    const positions = migrations.map((migration) => group.indexOf(migration));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((left, right) => left - right));

    const projectAccounts = fs.readFileSync(path.join(root, migrations[0]), 'utf8');
    const registration = fs.readFileSync(path.join(root, migrations[1]), 'utf8');
    const recovery = fs.readFileSync(path.join(root, migrations[2]), 'utf8');
    expect(projectAccounts).toMatch(/CREATE TABLE IF NOT EXISTS inference_relay\.project_accounts/i);
    expect(projectAccounts).toMatch(/CREATE TABLE IF NOT EXISTS inference_relay\.project_account_sessions/i);
    expect(registration).toMatch(/ADD COLUMN IF NOT EXISTS last_used_at timestamptz/i);
    expect(recovery).toMatch(/ADD COLUMN IF NOT EXISTS recovery_email text/i);
    expect(recovery).toMatch(/CREATE TABLE IF NOT EXISTS inference_relay\.project_password_reset_tokens/i);
  });
});

describe('A-quant project output override migration', () => {
  it('ships a 4,096-token project cap for the active chat-latest grant in both core environments', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['inference-relay-domain'];
    const migrationPath = 'db/migrations/V200__a_quant_project_output_override.sql';
    const migration = fs.readFileSync(path.join(root, migrationPath), 'utf8');

    expect(config.profileGroups['core-development']).toContain('inference-relay-domain');
    expect(config.profileGroups['core-production']).toContain('inference-relay-domain');
    expect(group.indexOf(migrationPath))
      .toBeGreaterThan(group.indexOf('db/migrations/V199__inference_usage_unknown_reservations.sql'));
    expect(migration).toMatch(/ADD COLUMN max_output_tokens integer/i);
    expect(migration).toMatch(/WHERE p\.slug = 'a-quant'/i);
    expect(migration).toMatch(/m\.provider_model_id IN \('chat-latest', 'openai\/chat-latest'\)/i);
    expect(migration).toMatch(/50000000, 4096, NULL, NULL/i);
    expect(migration).toMatch(/CREATE OR REPLACE FUNCTION inference_relay\.refresh_a_quant_api_limits_for_profile\(\)/i);
    expect(migration).toMatch(/DELETE FROM inference_relay\.project_model_api_limits[\s\S]*?AND max_output_tokens IS NULL/i);
  });
});

describe('inference model quota defaults migration', () => {
  it('registers global per-model defaults and nullable project overrides in both core environments', () => {
    const config = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const group = config.groups['inference-relay-domain'];
    const migrationPath = 'db/migrations/V201__inference_model_quota_defaults.sql';
    const migration = fs.readFileSync(path.join(root, migrationPath), 'utf8');

    expect(config.profileGroups['core-development']).toContain('inference-relay-domain');
    expect(config.profileGroups['core-production']).toContain('inference-relay-domain');
    expect(group.indexOf(migrationPath))
      .toBeGreaterThan(group.indexOf('db/migrations/V200__a_quant_project_output_override.sql'));
    expect(migration).toMatch(/CREATE TABLE inference_relay\.model_profile_api_limits/i);
    expect(migration).toMatch(/ALTER COLUMN requests_per_minute DROP NOT NULL/i);
    expect(migration).toMatch(/ADD COLUMN max_context_tokens integer/i);
    expect(migration).toMatch(/GRANT SELECT, INSERT, UPDATE, DELETE ON inference_relay\.model_profile_api_limits TO inference_relay_console/i);
  });
});
