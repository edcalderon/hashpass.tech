// Version Configuration for BSL 2025 HASHPASS App
// Semantic Versioning: MAJOR.MINOR.PATCH

import packageJson from '../package.json';

export interface VersionInfo {
  version: string;
  buildNumber: number;
  releaseDate: string;
  releaseType: 'stable' | 'beta' | 'rc' | 'alpha';
  environment: 'development' | 'staging' | 'production';
  features: string[];
  bugfixes: string[];
  breakingChanges: string[];
  notes: string;
}

export interface VersionHistory {
  [version: string]: VersionInfo;
}

// Current Version Configuration - Auto-synced with package.json
export const CURRENT_VERSION: VersionInfo = {
  version: packageJson.version, // Single source of truth: package.json
  buildNumber: 202612302315, // Updated to current timestamp
  releaseDate: '2026-12-30',
  releaseType: 'stable',
  environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
  features: [
    // No new features
  ],
  bugfixes: [
    'activate explorer pagination on first tap (#695)'
  ],
  breakingChanges: [],
  notes: 'activate explorer pagination on first tap (#695)'
};

// Version History
export const VERSION_HISTORY: VersionHistory = {
  '1.9.259': {
    version: '1.9.259',
    buildNumber: 202612302315,
    releaseDate: '2026-12-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'activate explorer pagination on first tap (#695)'
    ],
    breakingChanges: [],
    notes: 'activate explorer pagination on first tap (#695)'
  },
  '1.9.258': {
    version: '1.9.258',
    buildNumber: 202612300157,
    releaseDate: '2026-12-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'apply A-quant output override'
    ],
    breakingChanges: [],
    notes: 'apply A-quant output override'
  },
  '1.9.257': {
    version: '1.9.257',
    buildNumber: 202612292315,
    releaseDate: '2026-12-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'show model limits in project console',
      'add project alias quotas and usage reporting'
    ],
    bugfixes: [
      'prevent client-controlled fallback routing',
      'grant quota cleanup and align rate reset headers',
      'isolate deployment smoke scope',
      'normalize smoke model IDs',
      'repair model grants and key issuance'
    ],
    breakingChanges: [],
    notes: 'show model limits in project console; add project alias quotas and usage reporting; prevent client-controlled fallback routing; grant quota cleanup and align rate reset headers; isolate deployment smoke scope; normalize smoke model IDs; repair model grants and key issuance'
  },
  '1.9.256': {
    version: '1.9.256',
    buildNumber: 202612292002,
    releaseDate: '2026-12-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'apply inference account schema'
    ],
    breakingChanges: [],
    notes: 'apply inference account schema'
  },
  '1.9.255': {
    version: '1.9.255',
    buildNumber: 202612291932,
    releaseDate: '2026-12-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add project account management'
    ],
    bugfixes: [
      'scope partner account provisioning',
      'clarify account control readiness',
      'explain account creation readiness',
      'correct partner account onboarding'
    ],
    breakingChanges: [],
    notes: 'add project account management; scope partner account provisioning; clarify account control readiness; explain account creation readiness; correct partner account onboarding'
  },
  '1.9.254': {
    version: '1.9.254',
    buildNumber: 202612291654,
    releaseDate: '2026-12-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add project account recovery'
    ],
    bugfixes: [
      'render nftables address sets in Ansible',
      'advance club docs past published tags'
    ],
    breakingChanges: [],
    notes: 'add project account recovery; render nftables address sets in Ansible; advance club docs past published tags'
  },
  '1.9.253': {
    version: '1.9.253',
    buildNumber: 202612290236,
    releaseDate: '2026-12-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.253 release'
  },
  '1.9.252': {
    version: '1.9.252',
    buildNumber: 202612282151,
    releaseDate: '2026-12-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'automate OpenAI routing smoke test (#667)'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'automate OpenAI routing smoke test (#667)'
  },
  '1.9.251': {
    version: '1.9.251',
    buildNumber: 202612281952,
    releaseDate: '2026-12-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add restricted project API',
      'expose protected Bifrost dashboard',
      'add browser sign-in fallback',
      'add version footer and anti-framing',
      'add private Tailscale Serve route (#668)',
      'cap relay concurrency at eight',
      'deploy through private OIDC relay'
    ],
    bugfixes: [
      'reject malformed auth cookies',
      'parse rendered version footer in deploy check',
      'validate Infisical dotenv export',
      'publish branded dashboard and verify QR origin',
      'keep Bifrost config under runner workspace',
      'probe private gateway health',
      'narrow Serve tag ownership',
      'keep relay gateway on private Docker network',
      'align Bifrost relay runtime',
      'report Serve bootstrap failure cause',
      'handle missing Docker IPAM config',
      'reject deprecated CIG Infisical origin (#647)',
      'prefer Hashpass secrets and gate console access',
      'harden private secret deployment',
      'parse runtime device id reliably',
      'diagnose tailscale oidc claims',
      'use tailscale github action',
      'validate public tailscale oidc settings',
      'distinguish tailscale access failures',
      'classify Tailscale failures safely',
      'clarify volume guard failures',
      'accept GitHub OIDC endpoint hosts',
      'remove runner Node dependency',
      'exclude OVH baseline from AWS infra deploy',
      'bootstrap private deployment runner',
      'trim Docker build context',
      'require isolated runtime storage'
    ],
    breakingChanges: [],
    notes: 'add restricted project API; expose protected Bifrost dashboard; add browser sign-in fallback; add version footer and anti-framing; add private Tailscale Serve route (#668); cap relay concurrency at eight; deploy through private OIDC relay; reject malformed auth cookies; parse rendered version footer in deploy check; validate Infisical dotenv export; publish branded dashboard and verify QR origin; keep Bifrost config under runner workspace; probe private gateway health; narrow Serve tag ownership; keep relay gateway on private Docker network; align Bifrost relay runtime; report Serve bootstrap failure cause; handle missing Docker IPAM config; reject deprecated CIG Infisical origin (#647); prefer Hashpass secrets and gate console access; harden private secret deployment; parse runtime device id reliably; diagnose tailscale oidc claims; use tailscale github action; validate public tailscale oidc settings; distinguish tailscale access failures; classify Tailscale failures safely; clarify volume guard failures; accept GitHub OIDC endpoint hosts; remove runner Node dependency; exclude OVH baseline from AWS infra deploy; bootstrap private deployment runner; trim Docker build context; require isolated runtime storage'
  },
  '1.9.250': {
    version: '1.9.250',
    buildNumber: 202612261907,
    releaseDate: '2026-12-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add standalone release flow'
    ],
    bugfixes: [
      'omit missing public directory',
      'deploy image by digest'
    ],
    breakingChanges: [],
    notes: 'add standalone release flow; omit missing public directory; deploy image by digest'
  },
  '1.9.249': {
    version: '1.9.249',
    buildNumber: 202612260138,
    releaseDate: '2026-12-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add internal inference relay console'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add internal inference relay console'
  },
  '1.9.248': {
    version: '1.9.248',
    buildNumber: 202612240128,
    releaseDate: '2026-12-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add hardened Infisical and status platform (#644 #662 #663 #664)'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add hardened Infisical and status platform (#644 #662 #663 #664)'
  },
  '1.9.247': {
    version: '1.9.247',
    buildNumber: 202612212120,
    releaseDate: '2026-12-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.247 release'
  },
  '1.9.246': {
    version: '1.9.246',
    buildNumber: 202612211837,
    releaseDate: '2026-12-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add screenshot-only App Store upload mode'
    ],
    bugfixes: [
      'refine iOS dashboard and wallet UI',
      'correct Explore app store screenshots',
      'guard screenshot-only App Store uploads',
      'add iPhone and iPad frames to store screenshots',
      'remove wallet screenshot from App Store set',
      'refresh App Store review screenshots',
      'stop checking retired site pipelines'
    ],
    breakingChanges: [],
    notes: 'add screenshot-only App Store upload mode; refine iOS dashboard and wallet UI; correct Explore app store screenshots; guard screenshot-only App Store uploads; add iPhone and iPad frames to store screenshots; remove wallet screenshot from App Store set; refresh App Store review screenshots; stop checking retired site pipelines'
  },
  '1.9.245': {
    version: '1.9.245',
    buildNumber: 202612210229,
    releaseDate: '2026-12-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.245 release'
  },
  '1.9.244': {
    version: '1.9.244',
    buildNumber: 202612202255,
    releaseDate: '2026-12-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refresh dashboard and wallet flows'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refresh dashboard and wallet flows'
  },
  '1.9.243': {
    version: '1.9.243',
    buildNumber: 202612202232,
    releaseDate: '2026-12-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refresh dashboard and wallet flows'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refresh dashboard and wallet flows'
  },
  '1.9.242': {
    version: '1.9.242',
    buildNumber: 202612200436,
    releaseDate: '2026-12-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refresh dashboard and wallet flows'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refresh dashboard and wallet flows'
  },
  '1.9.241': {
    version: '1.9.241',
    buildNumber: 202612191726,
    releaseDate: '2026-12-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'secure Infisical SMTP bootstrap and document live baseline',
      'add restricted Infisical Route 53 edge',
      'add OVH host provisioning for Infisical',
      'add secure backup and deployment controls',
      'add portable self-hosted Infisical package',
      'use OVH native public cloud provider',
      'add opt-in OpenAI-compatible inference',
      'add docs/architecture.md',
      'add infra/ovh/main.tf',
      'add k8s/base/resources.yaml',
      'add k8s/base/kustomization.yaml',
      'add compose.yaml',
      'add Dockerfile',
      'add tests/server.test.ts',
      'add src/server.ts',
      'add src/types.ts',
      'add .dockerignore',
      'add .gitignore',
      'add tsconfig.json',
      'add package.json',
      'add README.md'
    ],
    bugfixes: [
      'correct Infisical edge configuration and status',
      'use supported OVH provider settings',
      'require unique Infisical recovery credentials',
      'normalize inference endpoint path'
    ],
    breakingChanges: [],
    notes: 'secure Infisical SMTP bootstrap and document live baseline; add restricted Infisical Route 53 edge; add OVH host provisioning for Infisical; add secure backup and deployment controls; add portable self-hosted Infisical package; use OVH native public cloud provider; add opt-in OpenAI-compatible inference; add docs/architecture.md; add infra/ovh/main.tf; add k8s/base/resources.yaml; add k8s/base/kustomization.yaml; add compose.yaml; add Dockerfile; add tests/server.test.ts; add src/server.ts; add src/types.ts; add .dockerignore; add .gitignore; add tsconfig.json; add package.json; add README.md; correct Infisical edge configuration and status; use supported OVH provider settings; require unique Infisical recovery credentials; normalize inference endpoint path'
  },
  '1.9.240': {
    version: '1.9.240',
    buildNumber: 202611250901,
    releaseDate: '2026-11-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'log artwork publish failures safely'
    ],
    breakingChanges: [],
    notes: 'log artwork publish failures safely'
  },
  '1.9.239': {
    version: '1.9.239',
    buildNumber: 202611250604,
    releaseDate: '2026-11-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'allow canonical CBWeek artwork URLs'
    ],
    breakingChanges: [],
    notes: 'allow canonical CBWeek artwork URLs'
  },
  '1.9.238': {
    version: '1.9.238',
    buildNumber: 202611242142,
    releaseDate: '2026-11-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'polish CBWeek attendee artwork (#524)'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'polish CBWeek attendee artwork (#524)'
  },
  '1.9.237': {
    version: '1.9.237',
    buildNumber: 202611241758,
    releaseDate: '2026-11-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'validate CBWeek production build config'
    ],
    breakingChanges: [],
    notes: 'validate CBWeek production build config'
  },
  '1.9.236': {
    version: '1.9.236',
    buildNumber: 202611241635,
    releaseDate: '2026-11-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add CBWeek artwork routes'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add CBWeek artwork routes'
  },
  '1.9.235': {
    version: '1.9.235',
    buildNumber: 202611240315,
    releaseDate: '2026-11-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'resolve event config in Storybook'
    ],
    breakingChanges: [],
    notes: 'resolve event config in Storybook'
  },
  '1.9.234': {
    version: '1.9.234',
    buildNumber: 202611240231,
    releaseDate: '2026-11-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add production tenant landing'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add production tenant landing'
  },
  '1.9.233': {
    version: '1.9.233',
    buildNumber: 202611191712,
    releaseDate: '2026-11-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'improve social icon contrast, header safe area and pass back layout'
    ],
    breakingChanges: [],
    notes: 'improve social icon contrast, header safe area and pass back layout'
  },
  '1.9.232': {
    version: '1.9.232',
    buildNumber: 202611182208,
    releaseDate: '2026-11-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'pin the fmt pod to C++17 for Xcode 26'
    ],
    breakingChanges: [],
    notes: 'pin the fmt pod to C++17 for Xcode 26'
  },
  '1.9.231': {
    version: '1.9.231',
    buildNumber: 202611182145,
    releaseDate: '2026-11-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.231 release'
  },
  '1.9.230': {
    version: '1.9.230',
    buildNumber: 202611180345,
    releaseDate: '2026-11-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'use a temporary CI keychain for signing and cap the job at 60 minutes',
      'make RecaptchaInterop modular for AppCheckCore',
      'scope modular headers to the Swift pod dependencies',
      'use manual signing with the Match profile for the app target',
      'resolve Expo workspace and IPA paths from the app root'
    ],
    breakingChanges: [],
    notes: 'use a temporary CI keychain for signing and cap the job at 60 minutes; make RecaptchaInterop modular for AppCheckCore; scope modular headers to the Swift pod dependencies; use manual signing with the Match profile for the app target; resolve Expo workspace and IPA paths from the app root'
  },
  '1.9.229': {
    version: '1.9.229',
    buildNumber: 202611180055,
    releaseDate: '2026-11-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add image picker usage string, push production mode, and export-compliance flag'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add image picker usage string, push production mode, and export-compliance flag'
  },
  '1.9.228': {
    version: '1.9.228',
    buildNumber: 202611171931,
    releaseDate: '2026-11-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'venue photos, real durations and official day labels for the agenda',
      'publish official Welcome Drink and Main Day hours and let admins manage event speakers'
    ],
    bugfixes: [
      'backfill general CBWeek 2026 passes for every verified account',
      'register the cbweek2026 chat room in production'
    ],
    breakingChanges: [],
    notes: 'venue photos, real durations and official day labels for the agenda; publish official Welcome Drink and Main Day hours and let admins manage event speakers; backfill general CBWeek 2026 passes for every verified account; register the cbweek2026 chat room in production'
  },
  '1.9.227': {
    version: '1.9.227',
    buildNumber: 202611171731,
    releaseDate: '2026-11-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'seed official CBWeek 2026 speakers and register contact messaging'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'seed official CBWeek 2026 speakers and register contact messaging'
  },
  '1.9.226': {
    version: '1.9.226',
    buildNumber: 202611162349,
    releaseDate: '2026-11-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'polish native PIN keypad (#622)'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'polish native PIN keypad (#622)'
  },
  '1.9.225': {
    version: '1.9.225',
    buildNumber: 202611161514,
    releaseDate: '2026-11-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'polish wallet and PIN mobile layout (#622)'
    ],
    breakingChanges: [],
    notes: 'polish wallet and PIN mobile layout (#622)'
  },
  '1.9.224': {
    version: '1.9.224',
    buildNumber: 202611152148,
    releaseDate: '2026-11-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'make authenticator optional and merge profile settings',
      'protect Wallet and Contacts with authenticator verification'
    ],
    bugfixes: [
      'preserve authenticator handoffs and contact drafts'
    ],
    breakingChanges: [],
    notes: 'make authenticator optional and merge profile settings; protect Wallet and Contacts with authenticator verification; preserve authenticator handoffs and contact drafts'
  },
  '1.9.223': {
    version: '1.9.223',
    buildNumber: 202611130246,
    releaseDate: '2026-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'run core dumps every 3 hours and add a daily all-clear email'
    ],
    breakingChanges: [],
    notes: 'run core dumps every 3 hours and add a daily all-clear email'
  },
  '1.9.222': {
    version: '1.9.222',
    buildNumber: 202611092310,
    releaseDate: '2026-11-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'skip unchanged database backup uploads'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'skip unchanged database backup uploads'
  },
  '1.9.221': {
    version: '1.9.221',
    buildNumber: 202611091859,
    releaseDate: '2026-11-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize landing cards',
      'tighten optional consent choice spacing',
      'map infra guard to its configured AWS account',
      'scope AWS identity checks to target environments',
      'verify AWS account before deployment',
      'align Supabase environment resolution with API host',
      'route opaque event requests by API host'
    ],
    breakingChanges: [],
    notes: 'stabilize landing cards; tighten optional consent choice spacing; map infra guard to its configured AWS account; scope AWS identity checks to target environments; verify AWS account before deployment; align Supabase environment resolution with API host; route opaque event requests by API host'
  },
  '1.9.220': {
    version: '1.9.220',
    buildNumber: 202611090052,
    releaseDate: '2026-11-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'reduce optional consent selector text size (#597)'
    ],
    breakingChanges: [],
    notes: 'reduce optional consent selector text size (#597)'
  },
  '1.9.219': {
    version: '1.9.219',
    buildNumber: 202611060044,
    releaseDate: '2026-11-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop metrics stream on touch',
      'prevent Safari landing flicker'
    ],
    breakingChanges: [],
    notes: 'stop metrics stream on touch; prevent Safari landing flicker'
  },
  '1.9.218': {
    version: '1.9.218',
    buildNumber: 202611051824,
    releaseDate: '2026-11-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'avoid flicker on touch-capable devices',
      'crossfade metric cards on touch',
      'gate feature card hover on fine pointers'
    ],
    breakingChanges: [],
    notes: 'avoid flicker on touch-capable devices; crossfade metric cards on touch; gate feature card hover on fine pointers'
  },
  '1.9.217': {
    version: '1.9.217',
    buildNumber: 202611030552,
    releaseDate: '2026-11-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'improve BSL welcome campaign video'
    ],
    breakingChanges: [],
    notes: 'improve BSL welcome campaign video'
  },
  '1.9.216': {
    version: '1.9.216',
    buildNumber: 202611030300,
    releaseDate: '2026-11-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'include notification visibility migration'
    ],
    breakingChanges: [],
    notes: 'include notification visibility migration'
  },
  '1.9.215': {
    version: '1.9.215',
    buildNumber: 202611030153,
    releaseDate: '2026-11-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add notification expiry and improve icons'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add notification expiry and improve icons'
  },
  '1.9.214': {
    version: '1.9.214',
    buildNumber: 202611030003,
    releaseDate: '2026-11-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add app notifications and campaign approval queue (#587)'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add app notifications and campaign approval queue (#587)'
  },
  '1.9.213': {
    version: '1.9.213',
    buildNumber: 202611022125,
    releaseDate: '2026-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'cast admin pass status enum'
    ],
    breakingChanges: [],
    notes: 'cast admin pass status enum'
  },
  '1.9.212': {
    version: '1.9.212',
    buildNumber: 202611021935,
    releaseDate: '2026-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'include pending claim and campaign migrations'
    ],
    breakingChanges: [],
    notes: 'include pending claim and campaign migrations'
  },
  '1.9.211': {
    version: '1.9.211',
    buildNumber: 202611021817,
    releaseDate: '2026-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route ticket claim reviews to event admins'
    ],
    breakingChanges: [],
    notes: 'route ticket claim reviews to event admins'
  },
  '1.9.210': {
    version: '1.9.210',
    buildNumber: 202611020609,
    releaseDate: '2026-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'gate campaigns on admin approval'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'gate campaigns on admin approval'
  },
  '1.9.209': {
    version: '1.9.209',
    buildNumber: 202611020446,
    releaseDate: '2026-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'separate marketing consent and polish mobile UI',
      'prepare BSL business offer campaign'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'separate marketing consent and polish mobile UI; prepare BSL business offer campaign'
  },
  '1.9.208': {
    version: '1.9.208',
    buildNumber: 202611020239,
    releaseDate: '2026-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'prepare BSL business offer campaign'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'prepare BSL business offer campaign'
  },
  '1.9.207': {
    version: '1.9.207',
    buildNumber: 202611020127,
    releaseDate: '2026-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'resolve pass card and notification layout'
    ],
    breakingChanges: [],
    notes: 'resolve pass card and notification layout'
  },
  '1.9.206': {
    version: '1.9.206',
    buildNumber: 202611012255,
    releaseDate: '2026-11-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add dedicated ticket claim flow'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add dedicated ticket claim flow'
  },
  '1.9.205': {
    version: '1.9.205',
    buildNumber: 202611011813,
    releaseDate: '2026-11-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'use mapped chat bubble icon'
    ],
    breakingChanges: [],
    notes: 'use mapped chat bubble icon'
  },
  '1.9.204': {
    version: '1.9.204',
    buildNumber: 202611010320,
    releaseDate: '2026-11-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'simplify chat key feedback and inbox UI'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'simplify chat key feedback and inbox UI'
  },
  '1.9.203': {
    version: '1.9.203',
    buildNumber: 202611010130,
    releaseDate: '2026-11-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'restore chat after a lost key'
    ],
    breakingChanges: [],
    notes: 'restore chat after a lost key'
  },
  '1.9.202': {
    version: '1.9.202',
    buildNumber: 202611010057,
    releaseDate: '2026-11-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'bound serverless db connections'
    ],
    breakingChanges: [],
    notes: 'bound serverless db connections'
  },
  '1.9.201': {
    version: '1.9.201',
    buildNumber: 202610312336,
    releaseDate: '2026-10-31',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'secure meeting chat API and preserve key recovery'
    ],
    breakingChanges: [],
    notes: 'secure meeting chat API and preserve key recovery'
  },
  '1.9.200': {
    version: '1.9.200',
    buildNumber: 202610312214,
    releaseDate: '2026-10-31',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'preserve meeting chat profiles and keys'
    ],
    breakingChanges: [],
    notes: 'preserve meeting chat profiles and keys'
  },
  '1.9.199': {
    version: '1.9.199',
    buildNumber: 202610312058,
    releaseDate: '2026-10-31',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route mobile data through authenticated APIs'
    ],
    breakingChanges: [],
    notes: 'route mobile data through authenticated APIs'
  },
  '1.9.198': {
    version: '1.9.198',
    buildNumber: 202610311906,
    releaseDate: '2026-10-31',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'avoid speaker lookup 406s'
    ],
    breakingChanges: [],
    notes: 'avoid speaker lookup 406s'
  },
  '1.9.197': {
    version: '1.9.197',
    buildNumber: 202610301942,
    releaseDate: '2026-10-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'serve artwork previews and deliver confirmation mail'
    ],
    breakingChanges: [],
    notes: 'serve artwork previews and deliver confirmation mail'
  },
  '1.9.196': {
    version: '1.9.196',
    buildNumber: 202610301835,
    releaseDate: '2026-10-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'ship the light-theme HashPass logo with the BSL attending overlay'
    ],
    breakingChanges: [],
    notes: 'ship the light-theme HashPass logo with the BSL attending overlay'
  },
  '1.9.195': {
    version: '1.9.195',
    buildNumber: 202610301731,
    releaseDate: '2026-10-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'keep artwork previews on short-link origin'
    ],
    breakingChanges: [],
    notes: 'keep artwork previews on short-link origin'
  },
  '1.9.194': {
    version: '1.9.194',
    buildNumber: 202610300450,
    releaseDate: '2026-10-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'publish first-party attending artwork previews'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'publish first-party attending artwork previews'
  },
  '1.9.193': {
    version: '1.9.193',
    buildNumber: 202610300447,
    releaseDate: '2026-10-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.193 release'
  },
  '1.9.192': {
    version: '1.9.192',
    buildNumber: 202610300050,
    releaseDate: '2026-10-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route BSL artwork share URLs to the links API'
    ],
    breakingChanges: [],
    notes: 'route BSL artwork share URLs to the links API'
  },
  '1.9.191': {
    version: '1.9.191',
    buildNumber: 202610292357,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'share captcha state across links API Lambda instances'
    ],
    breakingChanges: [],
    notes: 'share captcha state across links API Lambda instances'
  },
  '1.9.190': {
    version: '1.9.190',
    buildNumber: 202610292213,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'show version in event artwork footer'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'show version in event artwork footer'
  },
  '1.9.189': {
    version: '1.9.189',
    buildNumber: 202610292139,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'animate landing icons and metrics'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'animate landing icons and metrics'
  },
  '1.9.188': {
    version: '1.9.188',
    buildNumber: 202610292101,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route tenant footer links to Club'
    ],
    breakingChanges: [],
    notes: 'route tenant footer links to Club'
  },
  '1.9.187': {
    version: '1.9.187',
    buildNumber: 202610292015,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'never publish HTML with the immutable cache header'
    ],
    breakingChanges: [],
    notes: 'never publish HTML with the immutable cache header'
  },
  '1.9.186': {
    version: '1.9.186',
    buildNumber: 202610291434,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'replace landing testimonials with platform story'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'replace landing testimonials with platform story'
  },
  '1.9.185': {
    version: '1.9.185',
    buildNumber: 202610291338,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'bind migrations to deployment environments'
    ],
    breakingChanges: [],
    notes: 'bind migrations to deployment environments'
  },
  '1.9.184': {
    version: '1.9.184',
    buildNumber: 202610291302,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'show signed-in profile avatars'
    ],
    breakingChanges: [],
    notes: 'show signed-in profile avatars'
  },
  '1.9.183': {
    version: '1.9.183',
    buildNumber: 202610291210,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add WordPress Multisite baseline',
      'add host-aware BSL artwork routes',
      'animate attending landing'
    ],
    bugfixes: [
      'show host-specific attending footers',
      'ship footer logos in tenant overlays'
    ],
    breakingChanges: [],
    notes: 'add WordPress Multisite baseline; add host-aware BSL artwork routes; animate attending landing; show host-specific attending footers; ship footer logos in tenant overlays'
  },
  '1.9.182': {
    version: '1.9.182',
    buildNumber: 202610291045,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'share Club navigation on attending landing'
    ],
    breakingChanges: [],
    notes: 'share Club navigation on attending landing'
  },
  '1.9.181': {
    version: '1.9.181',
    buildNumber: 202610290936,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'make duplicate release tags idempotent (#538)'
    ],
    breakingChanges: [],
    notes: 'make duplicate release tags idempotent (#538)'
  },
  '1.9.180': {
    version: '1.9.180',
    buildNumber: 202610290857,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'support artwork for custom events',
      'refine attendance artwork themes',
      'refine BSL artwork template',
      'add personal artwork creator',
      'add localized testnet CTA'
    ],
    bugfixes: [
      'keep local attendance links local',
      'resolve release regressions and localized artwork',
      'keep testnet CTA in the current tab',
      'replace default share favicon'
    ],
    breakingChanges: [],
    notes: 'support artwork for custom events; refine attendance artwork themes; refine BSL artwork template; add personal artwork creator; add localized testnet CTA; keep local attendance links local; resolve release regressions and localized artwork; keep testnet CTA in the current tab; replace default share favicon'
  },
  '1.9.179': {
    version: '1.9.179',
    buildNumber: 202610290845,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refine BSL artwork template',
      'add personal artwork creator',
      'add localized testnet CTA'
    ],
    bugfixes: [
      'resolve release regressions and localized artwork',
      'keep testnet CTA in the current tab',
      'replace default share favicon'
    ],
    breakingChanges: [],
    notes: 'refine BSL artwork template; add personal artwork creator; add localized testnet CTA; resolve release regressions and localized artwork; keep testnet CTA in the current tab; replace default share favicon'
  },
  '1.9.178': {
    version: '1.9.178',
    buildNumber: 202610290709,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add localized testnet CTA'
    ],
    bugfixes: [
      'keep testnet CTA in the current tab',
      'replace default share favicon'
    ],
    breakingChanges: [],
    notes: 'add localized testnet CTA; keep testnet CTA in the current tab; replace default share favicon'
  },
  '1.9.177': {
    version: '1.9.177',
    buildNumber: 202610290501,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'gate claims with a knowledge quiz',
      'improve SEO and social previews'
    ],
    bugfixes: [
      'improve Lukas mobile scroll and cover Plane pages',
      'isolate Metro cache per worktree (#528)'
    ],
    breakingChanges: [],
    notes: 'gate claims with a knowledge quiz; improve SEO and social previews; improve Lukas mobile scroll and cover Plane pages; isolate Metro cache per worktree (#528)'
  },
  '1.9.176': {
    version: '1.9.176',
    buildNumber: 202610290315,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'gate claims with a knowledge quiz',
      'improve SEO and social previews'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'gate claims with a knowledge quiz; improve SEO and social previews'
  },
  '1.9.175': {
    version: '1.9.175',
    buildNumber: 202610290246,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'improve SEO and social previews'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'improve SEO and social previews'
  },
  '1.9.174': {
    version: '1.9.174',
    buildNumber: 202610290007,
    releaseDate: '2026-10-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'match the on-agenda check and bookmark chips, expand on hover or tap',
      'workshop agenda type, tinted dot-free badges and filter polish',
      'make agenda card titles the primary read',
      'add interactive reward journey',
      'shared StatusPill, top-right agenda badges and session bookmarks',
      'open Lukas landing in dev browser',
      'add Lukas landing live reload',
      'add localized Lukas explainer videos',
      'polish agenda session cards',
      'colour-coded, aligned per-process logs in dev:all',
      'real 3D LKS coin, animated icons, consistent landing UI'
    ],
    bugfixes: [
      'keep footer columns responsive',
      'polish landing icons and merchant form',
      'stabilize Lukas dev export startup',
      'reset Lukas video poster after playback',
      'let web hamburger receive taps',
      'sync drawer navigation open action',
      'use style pointer events on web',
      'restore dashboard menu hit target',
      'recover stale dashboard drawer open state',
      'match BSL media and captions to locale',
      'prepare BSL assets before rendering',
      'compile LUKAS FAQ catalog messages',
      'generate and validate welcome narration in the publish workflow',
      'typecheck video-studio against its own tsconfig'
    ],
    breakingChanges: [],
    notes: 'match the on-agenda check and bookmark chips, expand on hover or tap; workshop agenda type, tinted dot-free badges and filter polish; make agenda card titles the primary read; add interactive reward journey; shared StatusPill, top-right agenda badges and session bookmarks; open Lukas landing in dev browser; add Lukas landing live reload; add localized Lukas explainer videos; polish agenda session cards; colour-coded, aligned per-process logs in dev:all; real 3D LKS coin, animated icons, consistent landing UI; keep footer columns responsive; polish landing icons and merchant form; stabilize Lukas dev export startup; reset Lukas video poster after playback; let web hamburger receive taps; sync drawer navigation open action; use style pointer events on web; restore dashboard menu hit target; recover stale dashboard drawer open state; match BSL media and captions to locale; prepare BSL assets before rendering; compile LUKAS FAQ catalog messages; generate and validate welcome narration in the publish workflow; typecheck video-studio against its own tsconfig'
  },
  '1.9.173': {
    version: '1.9.173',
    buildNumber: 202610282026,
    releaseDate: '2026-10-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'real 3D LKS coin, animated icons, consistent landing UI'
    ],
    bugfixes: [
      'recover stale dashboard drawer open state',
      'match BSL media and captions to locale',
      'prepare BSL assets before rendering',
      'compile LUKAS FAQ catalog messages',
      'generate and validate welcome narration in the publish workflow',
      'typecheck video-studio against its own tsconfig'
    ],
    breakingChanges: [],
    notes: 'real 3D LKS coin, animated icons, consistent landing UI; recover stale dashboard drawer open state; match BSL media and captions to locale; prepare BSL assets before rendering; compile LUKAS FAQ catalog messages; generate and validate welcome narration in the publish workflow; typecheck video-studio against its own tsconfig'
  },
  '1.9.172': {
    version: '1.9.172',
    buildNumber: 202610281950,
    releaseDate: '2026-10-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'real 3D LKS coin, animated icons, consistent landing UI'
    ],
    bugfixes: [
      'match BSL media and captions to locale',
      'prepare BSL assets before rendering',
      'compile LUKAS FAQ catalog messages',
      'generate and validate welcome narration in the publish workflow',
      'typecheck video-studio against its own tsconfig'
    ],
    breakingChanges: [],
    notes: 'add narrated, locale-aware BSL Bogotá campaign; compile LUKAS FAQ catalogs without warnings; refresh the LUKAS landing with shared UI primitives'
  },
  '1.9.171': {
    version: '1.9.171',
    buildNumber: 202610280736,
    releaseDate: '2026-10-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'redesign responsive landing',
      'add scheduled BSL Bogota campaign films',
      'ship live Mission Control metrics and dashboard',
      'improve Lukas landing responsiveness',
      'upgrade LUKAS landing experience',
      'speed-style meeting requests with mutual agenda blocking',
      'explain the optional HASHPASS ID upgrade on the account page',
      'email a confirmation code and link right after first setup',
      'show inbox only when connected, add profile picture and account page',
      'continue with HASHPASS ID or email from the guest card'
    ],
    bugfixes: [
      'keep local campaign and API requests local',
      'clear stale mobile links before BSL builds',
      'address mission control review findings',
      'recover releases when push events are skipped',
      'reconcile cached pnpm links in CI',
      'prevent skipped production release automation',
      'centralize mobile API CORS handling',
      'resolve meeting and Lukas review findings',
      'stabilize meeting entitlements and coffee access',
      'follow type-only import chains in typecheck-changed sandbox',
      'address release review findings',
      'harden native mobile UI and camera flow',
      'route Companion origins to their own Supabase profile',
      'prevent production ahead of staging'
    ],
    breakingChanges: [],
    notes: 'redesign responsive landing; add scheduled BSL Bogota campaign films; ship live Mission Control metrics and dashboard; improve Lukas landing responsiveness; upgrade LUKAS landing experience; speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; keep local campaign and API requests local; clear stale mobile links before BSL builds; address mission control review findings; recover releases when push events are skipped; reconcile cached pnpm links in CI; prevent skipped production release automation; centralize mobile API CORS handling; resolve meeting and Lukas review findings; stabilize meeting entitlements and coffee access; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging'
  },
  '1.9.170': {
    version: '1.9.170',
    buildNumber: 202610280647,
    releaseDate: '2026-10-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add scheduled BSL Bogota campaign films',
      'ship live Mission Control metrics and dashboard',
      'improve Lukas landing responsiveness',
      'upgrade LUKAS landing experience',
      'speed-style meeting requests with mutual agenda blocking',
      'explain the optional HASHPASS ID upgrade on the account page',
      'email a confirmation code and link right after first setup',
      'show inbox only when connected, add profile picture and account page',
      'continue with HASHPASS ID or email from the guest card'
    ],
    bugfixes: [
      'address mission control review findings',
      'recover releases when push events are skipped',
      'reconcile cached pnpm links in CI',
      'prevent skipped production release automation',
      'centralize mobile API CORS handling',
      'resolve meeting and Lukas review findings',
      'stabilize meeting entitlements and coffee access',
      'follow type-only import chains in typecheck-changed sandbox',
      'address release review findings',
      'harden native mobile UI and camera flow',
      'route Companion origins to their own Supabase profile',
      'prevent production ahead of staging'
    ],
    breakingChanges: [],
    notes: 'add scheduled BSL Bogota campaign films; ship live Mission Control metrics and dashboard; improve Lukas landing responsiveness; upgrade LUKAS landing experience; speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; address mission control review findings; recover releases when push events are skipped; reconcile cached pnpm links in CI; prevent skipped production release automation; centralize mobile API CORS handling; resolve meeting and Lukas review findings; stabilize meeting entitlements and coffee access; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging'
  },
  '1.9.169': {
    version: '1.9.169',
    buildNumber: 202610280639,
    releaseDate: '2026-10-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'ship live Mission Control metrics and dashboard',
      'improve Lukas landing responsiveness',
      'upgrade LUKAS landing experience',
      'speed-style meeting requests with mutual agenda blocking',
      'explain the optional HASHPASS ID upgrade on the account page',
      'email a confirmation code and link right after first setup',
      'show inbox only when connected, add profile picture and account page',
      'continue with HASHPASS ID or email from the guest card'
    ],
    bugfixes: [
      'prevent skipped production release automation',
      'centralize mobile API CORS handling',
      'resolve meeting and Lukas review findings',
      'stabilize meeting entitlements and coffee access',
      'follow type-only import chains in typecheck-changed sandbox',
      'address release review findings',
      'harden native mobile UI and camera flow',
      'route Companion origins to their own Supabase profile',
      'prevent production ahead of staging'
    ],
    breakingChanges: [],
    notes: 'ship live Mission Control metrics and dashboard; improve Lukas landing responsiveness; upgrade LUKAS landing experience; speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; prevent skipped production release automation; centralize mobile API CORS handling; resolve meeting and Lukas review findings; stabilize meeting entitlements and coffee access; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging'
  },
  '1.9.168': {
    version: '1.9.168',
    buildNumber: 202610280314,
    releaseDate: '2026-10-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'upgrade LUKAS landing experience',
      'speed-style meeting requests with mutual agenda blocking',
      'explain the optional HASHPASS ID upgrade on the account page',
      'email a confirmation code and link right after first setup',
      'show inbox only when connected, add profile picture and account page',
      'continue with HASHPASS ID or email from the guest card'
    ],
    bugfixes: [
      'stabilize meeting entitlements and coffee access',
      'follow type-only import chains in typecheck-changed sandbox',
      'address release review findings',
      'harden native mobile UI and camera flow',
      'route Companion origins to their own Supabase profile',
      'prevent production ahead of staging'
    ],
    breakingChanges: [],
    notes: 'upgrade LUKAS landing experience; speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; stabilize meeting entitlements and coffee access; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging'
  },
  '1.9.167': {
    version: '1.9.167',
    buildNumber: 202610280036,
    releaseDate: '2026-10-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'speed-style meeting requests with mutual agenda blocking',
      'explain the optional HASHPASS ID upgrade on the account page',
      'email a confirmation code and link right after first setup',
      'show inbox only when connected, add profile picture and account page',
      'continue with HASHPASS ID or email from the guest card'
    ],
    bugfixes: [
      'follow type-only import chains in typecheck-changed sandbox',
      'address release review findings',
      'harden native mobile UI and camera flow',
      'route Companion origins to their own Supabase profile',
      'prevent production ahead of staging'
    ],
    breakingChanges: [],
    notes: 'speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging'
  },
  '1.9.166': {
    version: '1.9.166',
    buildNumber: 202610272032,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'explain the optional HASHPASS ID upgrade on the account page',
      'email a confirmation code and link right after first setup',
      'show inbox only when connected, add profile picture and account page',
      'continue with HASHPASS ID or email from the guest card'
    ],
    bugfixes: [
      'harden native mobile UI and camera flow',
      'route Companion origins to their own Supabase profile',
      'prevent production ahead of staging'
    ],
    breakingChanges: [],
    notes: 'explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging'
  },
  '1.9.165': {
    version: '1.9.165',
    buildNumber: 202610271001,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'closing first setup shows the public landing, not the dashboard'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'closing first setup shows the public landing, not the dashboard'
  },
  '1.9.164': {
    version: '1.9.164',
    buildNumber: 202610270935,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'provision production site and trust its origin'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'provision production site and trust its origin'
  },
  '1.9.163': {
    version: '1.9.163',
    buildNumber: 202610270839,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'connect dashboard auth flow',
      'make the status page private behind HASHPASS sign-in and fix its mobile layout',
      'add local agent control plane'
    ],
    bugfixes: [
      'reuse the shared FormField and keep the memory draft on failure'
    ],
    breakingChanges: [],
    notes: 'connect dashboard auth flow; make the status page private behind HASHPASS sign-in and fix its mobile layout; add local agent control plane; reuse the shared FormField and keep the memory draft on failure'
  },
  '1.9.162': {
    version: '1.9.162',
    buildNumber: 202610270748,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'publish the command center at work.hashpass.tech/status',
      'replace page bodies in place and publish the visual command center',
      'publish generated pages through the page account',
      'add local SMA companion memory'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'publish the command center at work.hashpass.tech/status; replace page bodies in place and publish the visual command center; publish generated pages through the page account; add local SMA companion memory'
  },
  '1.9.161': {
    version: '1.9.161',
    buildNumber: 202610270548,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'serve Plane page tool from the gateway via a service account'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'serve Plane page tool from the gateway via a service account'
  },
  '1.9.160': {
    version: '1.9.160',
    buildNumber: 202610270443,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'en/es/ja, shared settings, narrated intro film and landing polish',
      'shared settings menu and model for Club, Companion and mobile'
    ],
    bugfixes: [
      'bridge modern discovery to legacy Plane'
    ],
    breakingChanges: [],
    notes: 'en/es/ja, shared settings, narrated intro film and landing polish; shared settings menu and model for Club, Companion and mobile; bridge modern discovery to legacy Plane'
  },
  '1.9.159': {
    version: '1.9.159',
    buildNumber: 202610270433,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'en/es/ja, shared settings, narrated intro film and landing polish',
      'shared settings menu and model for Club, Companion and mobile'
    ],
    bugfixes: [
      'bridge modern discovery to legacy Plane'
    ],
    breakingChanges: [],
    notes: 'en/es/ja, shared settings, narrated intro film and landing polish; shared settings menu and model for Club, Companion and mobile; bridge modern discovery to legacy Plane'
  },
  '1.9.158': {
    version: '1.9.158',
    buildNumber: 202610270228,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.158 release'
  },
  '1.9.157': {
    version: '1.9.157',
    buildNumber: 202610270209,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'verify Muse Spark and Voice Transcribe access, document exemplars'
    ],
    bugfixes: [
      'correct workspace slug to \'plane\' and release plugin v1.0.4'
    ],
    breakingChanges: [],
    notes: 'verify Muse Spark and Voice Transcribe access, document exemplars; correct workspace slug to \'plane\' and release plugin v1.0.4'
  },
  '1.9.156': {
    version: '1.9.156',
    buildNumber: 202610270058,
    releaseDate: '2026-10-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.156 release'
  },
  '1.9.155': {
    version: '1.9.155',
    buildNumber: 202610262359,
    releaseDate: '2026-10-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'explain freshness alerts in plain language'
    ],
    bugfixes: [
      'accept standard OIDC identity claims'
    ],
    breakingChanges: [],
    notes: 'explain freshness alerts in plain language; accept standard OIDC identity claims'
  },
  '1.9.154': {
    version: '1.9.154',
    buildNumber: 202610262213,
    releaseDate: '2026-10-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop icon flicker during 3D pass tilt',
      'emit trailing-slash login and consent URLs so the signed OAuth query survives'
    ],
    breakingChanges: [],
    notes: 'stop icon flicker during 3D pass tilt; emit trailing-slash login and consent URLs so the signed OAuth query survives'
  },
  '1.9.153': {
    version: '1.9.153',
    buildNumber: 202610261924,
    releaseDate: '2026-10-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'harden authorization handoff'
    ],
    breakingChanges: [],
    notes: 'harden authorization handoff'
  },
  '1.9.152': {
    version: '1.9.152',
    buildNumber: 202610261815,
    releaseDate: '2026-10-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'define safe action contracts',
      'add evidence-based capsule reconciliation'
    ],
    bugfixes: [
      'keep confirmation secrets out of model turns',
      'clear filled fields and stop mutating previous evidence'
    ],
    breakingChanges: [],
    notes: 'define safe action contracts; add evidence-based capsule reconciliation; keep confirmation secrets out of model turns; clear filled fields and stop mutating previous evidence'
  },
  '1.9.151': {
    version: '1.9.151',
    buildNumber: 202610260447,
    releaseDate: '2026-10-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'derive BSL Colombia sync profile from branch, not job-level matrix if'
    ],
    breakingChanges: [],
    notes: 'derive BSL Colombia sync profile from branch, not job-level matrix if'
  },
  '1.9.150': {
    version: '1.9.150',
    buildNumber: 202610260342,
    releaseDate: '2026-10-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'die-cut perforation and robust web camera permissions',
      'universal ticket QR scanning with one-owner claims and misuse reports'
    ],
    bugfixes: [
      'annotate scanner camera mount error parameter',
      'pair solid fills with on-fill tokens to fix dark-mode upgrade button contrast'
    ],
    breakingChanges: [],
    notes: 'die-cut perforation and robust web camera permissions; universal ticket QR scanning with one-owner claims and misuse reports; annotate scanner camera mount error parameter; pair solid fills with on-fill tokens to fix dark-mode upgrade button contrast'
  },
  '1.9.149': {
    version: '1.9.149',
    buildNumber: 202610260112,
    releaseDate: '2026-10-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add pass lifecycle and event chat workflows'
    ],
    bugfixes: [
      'reuse shared wallet action buttons',
      'use shared reaction controls',
      'retain ticket QR proof on resubmission',
      'preserve automatic pass QR issuance',
      'harden external ticket claims',
      'bind pass QR issuance to owner and recover failed transfer emails',
      'prevent duplicate pass entitlements',
      'harden public pass transfers'
    ],
    breakingChanges: [],
    notes: 'add pass lifecycle and event chat workflows; reuse shared wallet action buttons; use shared reaction controls; retain ticket QR proof on resubmission; preserve automatic pass QR issuance; harden external ticket claims; bind pass QR issuance to owner and recover failed transfer emails; prevent duplicate pass entitlements; harden public pass transfers'
  },
  '1.9.148': {
    version: '1.9.148',
    buildNumber: 202610252350,
    releaseDate: '2026-10-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add pass lifecycle and event chat workflows'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add pass lifecycle and event chat workflows'
  },
  '1.9.147': {
    version: '1.9.147',
    buildNumber: 202610251739,
    releaseDate: '2026-10-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refine event card badges',
      'add spacious event grid cards',
      'reveal bookmark labels on hover',
      'refine event card room actions'
    ],
    bugfixes: [
      'quiet networking telemetry logs'
    ],
    breakingChanges: [],
    notes: 'refine event card badges; add spacious event grid cards; reveal bookmark labels on hover; refine event card room actions; quiet networking telemetry logs'
  },
  '1.9.146': {
    version: '1.9.146',
    buildNumber: 202610251431,
    releaseDate: '2026-10-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'keep QR ticket scans read only'
    ],
    breakingChanges: [],
    notes: 'keep QR ticket scans read only'
  },
  '1.9.145': {
    version: '1.9.145',
    buildNumber: 202610250408,
    releaseDate: '2026-10-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'harden QR camera permission flow'
    ],
    breakingChanges: [],
    notes: 'harden QR camera permission flow'
  },
  '1.9.144': {
    version: '1.9.144',
    buildNumber: 202610250203,
    releaseDate: '2026-10-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'formalize passive directory status',
      'complete non-custodial wallet flow',
      'PIN-protected hybrid vault wizard, create-only, full-screen secure steps'
    ],
    bugfixes: [
      'use valid wallet source link',
      'register wallet migrations for core production',
      'use shared passive status token',
      'tighten balance test URL checks',
      'address PR review findings on the gate, recovery and PIN change',
      'use shared design tokens instead of literal radii and colors',
      'explicit parameter types for the isolated changed-file typecheck'
    ],
    breakingChanges: [],
    notes: 'formalize passive directory status; complete non-custodial wallet flow; PIN-protected hybrid vault wizard, create-only, full-screen secure steps; use valid wallet source link; register wallet migrations for core production; use shared passive status token; tighten balance test URL checks; address PR review findings on the gate, recovery and PIN change; use shared design tokens instead of literal radii and colors; explicit parameter types for the isolated changed-file typecheck'
  },
  '1.9.143': {
    version: '1.9.143',
    buildNumber: 202610250029,
    releaseDate: '2026-10-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'formalize passive directory status',
      'complete non-custodial wallet flow',
      'PIN-protected hybrid vault wizard, create-only, full-screen secure steps'
    ],
    bugfixes: [
      'tighten balance test URL checks',
      'address PR review findings on the gate, recovery and PIN change',
      'use shared design tokens instead of literal radii and colors',
      'explicit parameter types for the isolated changed-file typecheck'
    ],
    breakingChanges: [],
    notes: 'formalize passive directory status; complete non-custodial wallet flow; PIN-protected hybrid vault wizard, create-only, full-screen secure steps; tighten balance test URL checks; address PR review findings on the gate, recovery and PIN change; use shared design tokens instead of literal radii and colors; explicit parameter types for the isolated changed-file typecheck'
  },
  '1.9.142': {
    version: '1.9.142',
    buildNumber: 202610242108,
    releaseDate: '2026-10-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'PIN-protected hybrid vault wizard, create-only, full-screen secure steps'
    ],
    bugfixes: [
      'explicit parameter types for the isolated changed-file typecheck'
    ],
    breakingChanges: [],
    notes: 'PIN-protected hybrid vault wizard, create-only, full-screen secure steps; explicit parameter types for the isolated changed-file typecheck'
  },
  '1.9.141': {
    version: '1.9.141',
    buildNumber: 202610230111,
    releaseDate: '2026-10-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'deduplicate Better Auth OAuth identities'
    ],
    breakingChanges: [],
    notes: 'deduplicate Better Auth OAuth identities'
  },
  '1.9.140': {
    version: '1.9.140',
    buildNumber: 202610230008,
    releaseDate: '2026-10-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'bound Better Auth session requests'
    ],
    breakingChanges: [],
    notes: 'bound Better Auth session requests'
  },
  '1.9.139': {
    version: '1.9.139',
    buildNumber: 202610221852,
    releaseDate: '2026-10-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.139 release'
  },
  '1.9.138': {
    version: '1.9.138',
    buildNumber: 202610221849,
    releaseDate: '2026-10-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.138 release'
  },
  '1.9.137': {
    version: '1.9.137',
    buildNumber: 202610221720,
    releaseDate: '2026-10-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'guided profile claim with email verification and admin alerts',
      'prepare BSL 2026 campaign and reusable admin operations'
    ],
    bugfixes: [
      'select Node through .nvmrc in marketing storage workflow',
      'preserve shared dev database pooler',
      'resolve promotion PRs reliably'
    ],
    breakingChanges: [],
    notes: 'guided profile claim with email verification and admin alerts; prepare BSL 2026 campaign and reusable admin operations; select Node through .nvmrc in marketing storage workflow; preserve shared dev database pooler; resolve promotion PRs reliably'
  },
  '1.9.136': {
    version: '1.9.136',
    buildNumber: 202610221618,
    releaseDate: '2026-10-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'prepare BSL 2026 campaign and reusable admin operations'
    ],
    bugfixes: [
      'preserve shared dev database pooler',
      'resolve promotion PRs reliably'
    ],
    breakingChanges: [],
    notes: 'prepare BSL 2026 campaign and reusable admin operations; preserve shared dev database pooler; resolve promotion PRs reliably'
  },
  '1.9.135': {
    version: '1.9.135',
    buildNumber: 202610211941,
    releaseDate: '2026-10-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add interest-based networking and progression',
      'let the read-only backup role fetch pre-migration dumps'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add interest-based networking and progression; let the read-only backup role fetch pre-migration dumps'
  },
  '1.9.134': {
    version: '1.9.134',
    buildNumber: 202610210907,
    releaseDate: '2026-10-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'retention tiers, Object Lock, cross-region replica and pre-migration dump'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'retention tiers, Object Lock, cross-region replica and pre-migration dump'
  },
  '1.9.133': {
    version: '1.9.133',
    buildNumber: 202610210654,
    releaseDate: '2026-10-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.133 release'
  },
  '1.9.132': {
    version: '1.9.132',
    buildNumber: 202610210255,
    releaseDate: '2026-10-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'consolidate BSL production data into the core database',
      'collapse speaker pass tiers into one expandable row and lift pending badge contrast',
      'redirect hashpass.lat and www to hashpass.tech'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'consolidate BSL production data into the core database; collapse speaker pass tiers into one expandable row and lift pending badge contrast; redirect hashpass.lat and www to hashpass.tech'
  },
  '1.9.131': {
    version: '1.9.131',
    buildNumber: 202610200141,
    releaseDate: '2026-10-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'type avatar upload error callback for isolated typecheck',
      'striped capital-letter avatar fallback in sidebar and profile'
    ],
    breakingChanges: [],
    notes: 'type avatar upload error callback for isolated typecheck; striped capital-letter avatar fallback in sidebar and profile'
  },
  '1.9.130': {
    version: '1.9.130',
    buildNumber: 202610200140,
    releaseDate: '2026-10-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'type avatar upload error callback for isolated typecheck',
      'striped capital-letter avatar fallback in sidebar and profile'
    ],
    breakingChanges: [],
    notes: 'type avatar upload error callback for isolated typecheck; striped capital-letter avatar fallback in sidebar and profile'
  },
  '1.9.129': {
    version: '1.9.129',
    buildNumber: 202610200111,
    releaseDate: '2026-10-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'single reload control, drop scroll-to-top'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'single reload control, drop scroll-to-top'
  },
  '1.9.128': {
    version: '1.9.128',
    buildNumber: 202610200006,
    releaseDate: '2026-10-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'avoid typeof import cast that breaks isolated typecheck',
      'drop effigy.im avatars that 500 on testimonials'
    ],
    breakingChanges: [],
    notes: 'avoid typeof import cast that breaks isolated typecheck; drop effigy.im avatars that 500 on testimonials'
  },
  '1.9.127': {
    version: '1.9.127',
    buildNumber: 202610190749,
    releaseDate: '2026-10-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'type block callbacks explicitly for isolated typecheck',
      'make terms/privacy drawers read-only, shorten Storybook title',
      'replace dead bsl2025.hashpass.tech links',
      'back arrow falls back to home when opened directly'
    ],
    breakingChanges: [],
    notes: 'type block callbacks explicitly for isolated typecheck; make terms/privacy drawers read-only, shorten Storybook title; replace dead bsl2025.hashpass.tech links; back arrow falls back to home when opened directly'
  },
  '1.9.126': {
    version: '1.9.126',
    buildNumber: 202610190514,
    releaseDate: '2026-10-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'improve support and static delivery'
    ],
    breakingChanges: [],
    notes: 'improve support and static delivery'
  },
  '1.9.125': {
    version: '1.9.125',
    buildNumber: 202610190343,
    releaseDate: '2026-10-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'sync social avatars across drawer and uploads'
    ],
    breakingChanges: [],
    notes: 'sync social avatars across drawer and uploads'
  },
  '1.9.124': {
    version: '1.9.124',
    buildNumber: 202610190144,
    releaseDate: '2026-10-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route X OAuth callbacks through Better Auth'
    ],
    breakingChanges: [],
    notes: 'route X OAuth callbacks through Better Auth'
  },
  '1.9.123': {
    version: '1.9.123',
    buildNumber: 202610182345,
    releaseDate: '2026-10-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'native X sign-in through the system auth session'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'native X sign-in through the system auth session'
  },
  '1.9.122': {
    version: '1.9.122',
    buildNumber: 202610182219,
    releaseDate: '2026-10-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.122 release'
  },
  '1.9.121': {
    version: '1.9.121',
    buildNumber: 202610180151,
    releaseDate: '2026-10-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route BSL speakers to the correct tenant'
    ],
    breakingChanges: [],
    notes: 'route BSL speakers to the correct tenant'
  },
  '1.9.120': {
    version: '1.9.120',
    buildNumber: 202610172327,
    releaseDate: '2026-10-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'compact dashboard sidebar'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'compact dashboard sidebar'
  },
  '1.9.119': {
    version: '1.9.119',
    buildNumber: 202610172031,
    releaseDate: '2026-10-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'preserve Apple form-post callback'
    ],
    breakingChanges: [],
    notes: 'preserve Apple form-post callback'
  },
  '1.9.118': {
    version: '1.9.118',
    buildNumber: 202610160310,
    releaseDate: '2026-10-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'enable Apple form-post state cookies'
    ],
    breakingChanges: [],
    notes: 'enable Apple form-post state cookies'
  },
  '1.9.117': {
    version: '1.9.117',
    buildNumber: 202610160221,
    releaseDate: '2026-10-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'preserve web OAuth callback parameters'
    ],
    breakingChanges: [],
    notes: 'preserve web OAuth callback parameters'
  },
  '1.9.116': {
    version: '1.9.116',
    buildNumber: 202610151821,
    releaseDate: '2026-10-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'complete native Apple sign-in'
    ],
    breakingChanges: [],
    notes: 'complete native Apple sign-in'
  },
  '1.9.115': {
    version: '1.9.115',
    buildNumber: 202610151713,
    releaseDate: '2026-10-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'complete dashboard drawer translations'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'complete dashboard drawer translations'
  },
  '1.9.114': {
    version: '1.9.114',
    buildNumber: 202610150742,
    releaseDate: '2026-10-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refine responsive social sign-in'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refine responsive social sign-in'
  },
  '1.9.113': {
    version: '1.9.113',
    buildNumber: 202610150433,
    releaseDate: '2026-10-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.113 release'
  },
  '1.9.112': {
    version: '1.9.112',
    buildNumber: 202610150352,
    releaseDate: '2026-10-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'separate pending speaker profiles'
    ],
    breakingChanges: [],
    notes: 'separate pending speaker profiles'
  },
  '1.9.111': {
    version: '1.9.111',
    buildNumber: 202610102225,
    releaseDate: '2026-10-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'drop unconfirmed TGE date, improve FAQ with real lukas.lat docs'
    ],
    breakingChanges: [],
    notes: 'drop unconfirmed TGE date, improve FAQ with real lukas.lat docs'
  },
  '1.9.110': {
    version: '1.9.110',
    buildNumber: 202610101050,
    releaseDate: '2026-10-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'resolve omni-chain overlap/connector bugs, wire up i18n switcher'
    ],
    breakingChanges: [],
    notes: 'resolve omni-chain overlap/connector bugs, wire up i18n switcher'
  },
  '1.9.109': {
    version: '1.9.109',
    buildNumber: 202610100936,
    releaseDate: '2026-10-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'rewrite landing copy, fix satellite overlap bug'
    ],
    breakingChanges: [],
    notes: 'rewrite landing copy, fix satellite overlap bug'
  },
  '1.9.108': {
    version: '1.9.108',
    buildNumber: 202610100711,
    releaseDate: '2026-10-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.108 release'
  },
  '1.9.107': {
    version: '1.9.107',
    buildNumber: 202610100128,
    releaseDate: '2026-10-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'use production Lukas deploy role',
      'report promotion resolution failures',
      'release from post-merge main push',
      'redact AWS account mismatch details',
      'repair Lukas reusable workflow validation',
      'add SEO metadata and social assets',
      'preserve every queued Lukas publication',
      'use supported Lukas concurrency syntax',
      'queue Lukas publish job safely',
      'address Lukas deployment review',
      'require release refs for Lukas pushes',
      'restrict manual Lukas deploys to released refs'
    ],
    breakingChanges: [],
    notes: 'use production Lukas deploy role; report promotion resolution failures; release from post-merge main push; redact AWS account mismatch details; repair Lukas reusable workflow validation; add SEO metadata and social assets; preserve every queued Lukas publication; use supported Lukas concurrency syntax; queue Lukas publish job safely; address Lukas deployment review; require release refs for Lukas pushes; restrict manual Lukas deploys to released refs'
  },
  '1.9.106': {
    version: '1.9.106',
    buildNumber: 202610092355,
    releaseDate: '2026-10-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'add SEO metadata and social assets',
      'preserve every queued Lukas publication',
      'use supported Lukas concurrency syntax',
      'queue Lukas publish job safely',
      'address Lukas deployment review',
      'require release refs for Lukas pushes',
      'restrict manual Lukas deploys to released refs'
    ],
    breakingChanges: [],
    notes: 'add SEO metadata and social assets; preserve every queued Lukas publication; use supported Lukas concurrency syntax; queue Lukas publish job safely; address Lukas deployment review; require release refs for Lukas pushes; restrict manual Lukas deploys to released refs'
  },
  '1.9.105': {
    version: '1.9.105',
    buildNumber: 202610081758,
    releaseDate: '2026-10-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'require release refs for Lukas pushes',
      'restrict manual Lukas deploys to released refs'
    ],
    breakingChanges: [],
    notes: 'require release refs for Lukas pushes; restrict manual Lukas deploys to released refs'
  },
  '1.9.104': {
    version: '1.9.104',
    buildNumber: 202610071943,
    releaseDate: '2026-10-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'publish profiles and queue meeting requests'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'publish profiles and queue meeting requests'
  },
  '1.9.103': {
    version: '1.9.103',
    buildNumber: 202610071600,
    releaseDate: '2026-10-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'configure BSL Colombia sync credentials and remove retired events domain'
    ],
    breakingChanges: [],
    notes: 'configure BSL Colombia sync credentials and remove retired events domain'
  },
  '1.9.102': {
    version: '1.9.102',
    buildNumber: 202610061918,
    releaseDate: '2026-10-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add Sign in with X (Twitter) via Better Auth (web only)'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add Sign in with X (Twitter) via Better Auth (web only)'
  },
  '1.9.101': {
    version: '1.9.101',
    buildNumber: 202610060147,
    releaseDate: '2026-10-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add branded favicon and legal footer'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add branded favicon and legal footer'
  },
  '1.9.100': {
    version: '1.9.100',
    buildNumber: 202610060052,
    releaseDate: '2026-10-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'align landing with LatAm index'
    ],
    bugfixes: [
      'serve landing from lks route',
      'create Lukas build output path correctly'
    ],
    breakingChanges: [],
    notes: 'align landing with LatAm index; serve landing from lks route; create Lukas build output path correctly'
  },
  '1.9.99': {
    version: '1.9.99',
    buildNumber: 202610051848,
    releaseDate: '2026-10-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'gate guest-mode agenda/speakers on per-event public flags'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'gate guest-mode agenda/speakers on per-event public flags'
  },
  '1.9.98': {
    version: '1.9.98',
    buildNumber: 202610051448,
    releaseDate: '2026-10-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'preserve local Better Auth OAuth sessions'
    ],
    breakingChanges: [],
    notes: 'preserve local Better Auth OAuth sessions'
  },
  '1.9.97': {
    version: '1.9.97',
    buildNumber: 202610042332,
    releaseDate: '2026-10-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add calendar subscriptions in settings'
    ],
    bugfixes: [
      'publish complete agenda subscriptions',
      'resolve local BSL assets and OAuth errors',
      'create logos/bsl directory to stop Metro ENOENT error loop'
    ],
    breakingChanges: [],
    notes: 'add calendar subscriptions in settings; publish complete agenda subscriptions; resolve local BSL assets and OAuth errors; create logos/bsl directory to stop Metro ENOENT error loop'
  },
  '1.9.96': {
    version: '1.9.96',
    buildNumber: 202610042325,
    releaseDate: '2026-10-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'resolve local BSL assets and OAuth errors',
      'create logos/bsl directory to stop Metro ENOENT error loop'
    ],
    breakingChanges: [],
    notes: 'resolve local BSL assets and OAuth errors; create logos/bsl directory to stop Metro ENOENT error loop'
  },
  '1.9.95': {
    version: '1.9.95',
    buildNumber: 202610041827,
    releaseDate: '2026-10-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add demo/tech videos, demo page, one-page PDF report, and source zip',
      'add --local-proof flag to dev:all for the LocalProof site',
      'add version tracker, release script, and footer display',
      'add apex_target toggle for GitHub Pages cutover',
      'redesign LocalProof public website',
      'add lightweight offline portal',
      'add captive portal firmware',
      'add ESP8266 PlatformIO config',
      'add LocalPass offline tourism MVP'
    ],
    bugfixes: [
      'resolve claim_port subshell bug that broke duplicate-port detection',
      'give the labeled illustration and trust-strip a nameable role',
      'honor reduced motion and contrast',
      'address PR review findings (subtree history, release push/guard)',
      'exclude apps/localpass from typecheck-changed\'s mobile sandbox',
      'regenerate lockfile, adopt shared UI, add real coverage'
    ],
    breakingChanges: [],
    notes: 'add demo/tech videos, demo page, one-page PDF report, and source zip; add --local-proof flag to dev:all for the LocalProof site; add version tracker, release script, and footer display; add apex_target toggle for GitHub Pages cutover; redesign LocalProof public website; add lightweight offline portal; add captive portal firmware; add ESP8266 PlatformIO config; add LocalPass offline tourism MVP; resolve claim_port subshell bug that broke duplicate-port detection; give the labeled illustration and trust-strip a nameable role; honor reduced motion and contrast; address PR review findings (subtree history, release push/guard); exclude apps/localpass from typecheck-changed\'s mobile sandbox; regenerate lockfile, adopt shared UI, add real coverage'
  },
  '1.9.94': {
    version: '1.9.94',
    buildNumber: 202610031314,
    releaseDate: '2026-10-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'E2E chat encryption key backup and restore'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'E2E chat encryption key backup and restore'
  },
  '1.9.93': {
    version: '1.9.93',
    buildNumber: 202610030719,
    releaseDate: '2026-10-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.93 release'
  },
  '1.9.92': {
    version: '1.9.92',
    buildNumber: 202610030556,
    releaseDate: '2026-10-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'harden landing motion and carousel behavior'
    ],
    breakingChanges: [],
    notes: 'harden landing motion and carousel behavior'
  },
  '1.9.91': {
    version: '1.9.91',
    buildNumber: 202610022055,
    releaseDate: '2026-10-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'load Hash Poker tickets from PKRR'
    ],
    breakingChanges: [],
    notes: 'load Hash Poker tickets from PKRR'
  },
  '1.9.90': {
    version: '1.9.90',
    buildNumber: 202610020359,
    releaseDate: '2026-10-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add Colombia Blockchain Week speaker banner (web)',
      'add Colombia Blockchain Week speaker-application CTA (mobile)',
      'add organizer and discovery experience'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add Colombia Blockchain Week speaker banner (web); add Colombia Blockchain Week speaker-application CTA (mobile); add organizer and discovery experience'
  },
  '1.9.89': {
    version: '1.9.89',
    buildNumber: 202610020306,
    releaseDate: '2026-10-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'replace embedded ticket checkout with an explicit organizer handoff',
      'pin BSL Colombia sync uploads to the speaker assets bucket region',
      'keep Apple sign-in state cookie alive across its form_post callback'
    ],
    breakingChanges: [],
    notes: 'replace embedded ticket checkout with an explicit organizer handoff; pin BSL Colombia sync uploads to the speaker assets bucket region; keep Apple sign-in state cookie alive across its form_post callback'
  },
  '1.9.88': {
    version: '1.9.88',
    buildNumber: 202610011119,
    releaseDate: '2026-10-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.88 release'
  },
  '1.9.87': {
    version: '1.9.87',
    buildNumber: 202610010740,
    releaseDate: '2026-10-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add Sign in with Apple',
      'retain signed build artifact'
    ],
    bugfixes: [
      'initialize pnpm before caching'
    ],
    breakingChanges: [],
    notes: 'add Sign in with Apple; retain signed build artifact; initialize pnpm before caching'
  },
  '1.9.86': {
    version: '1.9.86',
    buildNumber: 202609302154,
    releaseDate: '2026-09-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'initialize pnpm before caching',
      'type the CaptchaWidget test mock to accept its props arg',
      'preserve Android Fastlane package ID',
      'use registered App Store bundle identifier'
    ],
    breakingChanges: [],
    notes: 'initialize pnpm before caching; type the CaptchaWidget test mock to accept its props arg; preserve Android Fastlane package ID; use registered App Store bundle identifier'
  },
  '1.9.85': {
    version: '1.9.85',
    buildNumber: 202609301710,
    releaseDate: '2026-09-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'use registered App Store bundle identifier'
    ],
    breakingChanges: [],
    notes: 'use registered App Store bundle identifier'
  },
  '1.9.84': {
    version: '1.9.84',
    buildNumber: 202609301537,
    releaseDate: '2026-09-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add iOS Fastlane/TestFlight release pipeline',
      'public anonymous ticket submission gated by web CAPTCHA',
      'wire local Frappe Helpdesk into dev:all for Contact Support simulation'
    ],
    bugfixes: [
      'make local Frappe Helpdesk startup in dev:all non-fatal and idempotent',
      'use distinct icons for venue and city/country rows'
    ],
    breakingChanges: [],
    notes: 'add iOS Fastlane/TestFlight release pipeline; public anonymous ticket submission gated by web CAPTCHA; wire local Frappe Helpdesk into dev:all for Contact Support simulation; make local Frappe Helpdesk startup in dev:all non-fatal and idempotent; use distinct icons for venue and city/country rows'
  },
  '1.9.83': {
    version: '1.9.83',
    buildNumber: 202609300157,
    releaseDate: '2026-09-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Frappe Helpdesk integration + design-system drift fixes',
      'vertical action buttons, super-index type filter, HoverText, full venue location'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Frappe Helpdesk integration + design-system drift fixes; vertical action buttons, super-index type filter, HoverText, full venue location'
  },
  '1.9.82': {
    version: '1.9.82',
    buildNumber: 202609291930,
    releaseDate: '2026-09-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'vertical action buttons, super-index type filter, HoverText, full venue location'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'vertical action buttons, super-index type filter, HoverText, full venue location'
  },
  '1.9.81': {
    version: '1.9.81',
    buildNumber: 202609291615,
    releaseDate: '2026-09-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'skeleton-based reload instead of full splash, consolidate icon reveal buttons',
      'add CIG analytics tracker script to hashpass.club',
      'auto-chain production after beta on native mobile release'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'skeleton-based reload instead of full splash, consolidate icon reveal buttons; add CIG analytics tracker script to hashpass.club; auto-chain production after beta on native mobile release'
  },
  '1.9.80': {
    version: '1.9.80',
    buildNumber: 202609291430,
    releaseDate: '2026-09-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'improve mobile dashboard and agenda controls'
    ],
    breakingChanges: [],
    notes: 'improve mobile dashboard and agenda controls'
  },
  '1.9.79': {
    version: '1.9.79',
    buildNumber: 202609291010,
    releaseDate: '2026-09-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize agenda controls and auth bridge',
      'export testID helpers used by PR #291 coverage tests'
    ],
    breakingChanges: [],
    notes: 'stabilize agenda controls and auth bridge; export testID helpers used by PR #291 coverage tests'
  },
  '1.9.78': {
    version: '1.9.78',
    buildNumber: 202609290652,
    releaseDate: '2026-09-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'polish agenda and PWA interactions'
    ],
    breakingChanges: [],
    notes: 'polish agenda and PWA interactions'
  },
  '1.9.77': {
    version: '1.9.77',
    buildNumber: 202609290303,
    releaseDate: '2026-09-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add event hero video fallbacks',
      'sync BSL Colombia programme'
    ],
    bugfixes: [
      'complete consolidated release safeguards',
      'preserve signed MCP consent query',
      'harden Colombia programme sync'
    ],
    breakingChanges: [],
    notes: 'add event hero video fallbacks; sync BSL Colombia programme; complete consolidated release safeguards; preserve signed MCP consent query; harden Colombia programme sync'
  },
  '1.9.76': {
    version: '1.9.76',
    buildNumber: 202609290116,
    releaseDate: '2026-09-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'refresh Helpdesk proxy after deploy',
      'use external Plane object storage',
      'restore self-hosted deployment path'
    ],
    breakingChanges: [],
    notes: 'refresh Helpdesk proxy after deploy; use external Plane object storage; restore self-hosted deployment path'
  },
  '1.9.75': {
    version: '1.9.75',
    buildNumber: 202609282323,
    releaseDate: '2026-09-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.75 release'
  },
  '1.9.74': {
    version: '1.9.74',
    buildNumber: 202609281831,
    releaseDate: '2026-09-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add OAuth-protected Plane gateway'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add OAuth-protected Plane gateway'
  },
  '1.9.73': {
    version: '1.9.73',
    buildNumber: 202609280005,
    releaseDate: '2026-09-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'harden storage upgrade path'
    ],
    breakingChanges: [],
    notes: 'harden storage upgrade path'
  },
  '1.9.72': {
    version: '1.9.72',
    buildNumber: 202609272351,
    releaseDate: '2026-09-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.72 release'
  },
  '1.9.71': {
    version: '1.9.71',
    buildNumber: 202609262318,
    releaseDate: '2026-09-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'improve public event and install experiences'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'improve public event and install experiences'
  },
  '1.9.70': {
    version: '1.9.70',
    buildNumber: 202609262024,
    releaseDate: '2026-09-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'use DOM morph renderer on web'
    ],
    breakingChanges: [],
    notes: 'use DOM morph renderer on web'
  },
  '1.9.69': {
    version: '1.9.69',
    buildNumber: 202609261822,
    releaseDate: '2026-09-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'morph info icon on hover',
      'simplify executive signature'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'morph info icon on hover; simplify executive signature'
  },
  '1.9.68': {
    version: '1.9.68',
    buildNumber: 202609260119,
    releaseDate: '2026-09-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'normalize escaped lines in privacy scan',
      'sync drawers from canonical docs'
    ],
    breakingChanges: [],
    notes: 'normalize escaped lines in privacy scan; sync drawers from canonical docs'
  },
  '1.9.67': {
    version: '1.9.67',
    buildNumber: 202609252013,
    releaseDate: '2026-09-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add developer SDK documentation hub'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add developer SDK documentation hub'
  },
  '1.9.66': {
    version: '1.9.66',
    buildNumber: 202609251719,
    releaseDate: '2026-09-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'protect carousel artwork from text overlays',
      'serve legacy email signature assets'
    ],
    breakingChanges: [],
    notes: 'protect carousel artwork from text overlays; serve legacy email signature assets'
  },
  '1.9.65': {
    version: '1.9.65',
    buildNumber: 202609251622,
    releaseDate: '2026-09-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'repair pending Business access requests'
    ],
    breakingChanges: [],
    notes: 'repair pending Business access requests'
  },
  '1.9.64': {
    version: '1.9.64',
    buildNumber: 202609250959,
    releaseDate: '2026-09-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add verified business invitation flow'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add verified business invitation flow'
  },
  '1.9.63': {
    version: '1.9.63',
    buildNumber: 202609250845,
    releaseDate: '2026-09-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add branded event hero loops',
      'add Claude event brief workflow',
      'add Diffusion Studio handoff'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add branded event hero loops; add Claude event brief workflow; add Diffusion Studio handoff'
  },
  '1.9.62': {
    version: '1.9.62',
    buildNumber: 202609250614,
    releaseDate: '2026-09-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add self-hosted Plane and Helpdesk stack'
    ],
    bugfixes: [
      'target the alias migration in ordering test',
      'apply support schema in tenant migrations',
      'address PR security and integration review'
    ],
    breakingChanges: [],
    notes: 'add self-hosted Plane and Helpdesk stack; target the alias migration in ordering test; apply support schema in tenant migrations; address PR security and integration review'
  },
  '1.9.61': {
    version: '1.9.61',
    buildNumber: 202609250407,
    releaseDate: '2026-09-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'block untrusted SMS OTP sign-in'
    ],
    breakingChanges: [],
    notes: 'block untrusted SMS OTP sign-in'
  },
  '1.9.60': {
    version: '1.9.60',
    buildNumber: 202609242027,
    releaseDate: '2026-09-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'organize mobile event discovery',
      'add canonical event search aliases',
      'align mobile explorer action'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'organize mobile event discovery; add canonical event search aliases; align mobile explorer action'
  },
  '1.9.59': {
    version: '1.9.59',
    buildNumber: 202609241730,
    releaseDate: '2026-09-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'refine mobile event discovery'
    ],
    breakingChanges: [],
    notes: 'refine mobile event discovery'
  },
  '1.9.58': {
    version: '1.9.58',
    buildNumber: 202609240423,
    releaseDate: '2026-09-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'restore mobile event discovery controls'
    ],
    breakingChanges: [],
    notes: 'restore mobile event discovery controls'
  },
  '1.9.57': {
    version: '1.9.57',
    buildNumber: 202609240352,
    releaseDate: '2026-09-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refine landing event discovery and PWA install'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refine landing event discovery and PWA install'
  },
  '1.9.56': {
    version: '1.9.56',
    buildNumber: 202609240208,
    releaseDate: '2026-09-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add landing event discovery card'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add landing event discovery card'
  },
  '1.9.55': {
    version: '1.9.55',
    buildNumber: 202609240143,
    releaseDate: '2026-09-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'correct landing and email asset paths'
    ],
    breakingChanges: [],
    notes: 'correct landing and email asset paths'
  },
  '1.9.54': {
    version: '1.9.54',
    buildNumber: 202609232215,
    releaseDate: '2026-09-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'harden mobile landing safe areas'
    ],
    breakingChanges: [],
    notes: 'harden mobile landing safe areas'
  },
  '1.9.53': {
    version: '1.9.53',
    buildNumber: 202609232034,
    releaseDate: '2026-09-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'prevent mobile carousel and PWA icon clipping'
    ],
    breakingChanges: [],
    notes: 'prevent mobile carousel and PWA icon clipping'
  },
  '1.9.52': {
    version: '1.9.52',
    buildNumber: 202609231911,
    releaseDate: '2026-09-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'provision pnpm for cost alerts',
      'install mail dependency in cost guard',
      'send AWS cost alerts privately'
    ],
    breakingChanges: [],
    notes: 'provision pnpm for cost alerts; install mail dependency in cost guard; send AWS cost alerts privately'
  },
  '1.9.51': {
    version: '1.9.51',
    buildNumber: 202609231540,
    releaseDate: '2026-09-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'detect installed native updates'
    ],
    breakingChanges: [],
    notes: 'detect installed native updates'
  },
  '1.9.50': {
    version: '1.9.50',
    buildNumber: 202609230441,
    releaseDate: '2026-09-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'fit landing carousel on phones'
    ],
    breakingChanges: [],
    notes: 'fit landing carousel on phones'
  },
  '1.9.49': {
    version: '1.9.49',
    buildNumber: 202609220532,
    releaseDate: '2026-09-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'use branded HashpassLoader on remaining full-screen auth spinners',
      'stop native startup crash from Features\' raw fetch(\'/api/status\')'
    ],
    breakingChanges: [],
    notes: 'use branded HashpassLoader on remaining full-screen auth spinners; stop native startup crash from Features\' raw fetch(\'/api/status\')'
  },
  '1.9.48': {
    version: '1.9.48',
    buildNumber: 202609212137,
    releaseDate: '2026-09-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.48 release'
  },
  '1.9.47': {
    version: '1.9.47',
    buildNumber: 202609211512,
    releaseDate: '2026-09-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.47 release'
  },
  '1.9.46': {
    version: '1.9.46',
    buildNumber: 202609211408,
    releaseDate: '2026-09-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'polish mobile carousel feedback'
    ],
    breakingChanges: [],
    notes: 'polish mobile carousel feedback'
  },
  '1.9.45': {
    version: '1.9.45',
    buildNumber: 202609201836,
    releaseDate: '2026-09-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'strengthen interactive feature sections',
      'animate feature detail expansion',
      'refine feature disclosures'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'strengthen interactive feature sections; animate feature detail expansion; refine feature disclosures'
  },
  '1.9.44': {
    version: '1.9.44',
    buildNumber: 202609201744,
    releaseDate: '2026-09-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refine feature disclosures'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refine feature disclosures'
  },
  '1.9.43': {
    version: '1.9.43',
    buildNumber: 202609201744,
    releaseDate: '2026-09-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refine feature disclosures'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refine feature disclosures'
  },
  '1.9.42': {
    version: '1.9.42',
    buildNumber: 202609200945,
    releaseDate: '2026-09-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'target API 36 for Google Play submissions'
    ],
    breakingChanges: [],
    notes: 'target API 36 for Google Play submissions'
  },
  '1.9.41': {
    version: '1.9.41',
    buildNumber: 202609200855,
    releaseDate: '2026-09-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'unify public explorer and wallet onboarding experience'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'unify public explorer and wallet onboarding experience'
  },
  '1.9.40': {
    version: '1.9.40',
    buildNumber: 202609200450,
    releaseDate: '2026-09-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'animate only the {mode} word in the desktop hero, not the full line'
    ],
    breakingChanges: [],
    notes: 'animate only the {mode} word in the desktop hero, not the full line'
  },
  '1.9.39': {
    version: '1.9.39',
    buildNumber: 202609190019,
    releaseDate: '2026-09-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add partner media kit and public redirect'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add partner media kit and public redirect'
  },
  '1.9.38': {
    version: '1.9.38',
    buildNumber: 202609182047,
    releaseDate: '2026-09-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'provision CBWeek access and verified event grants'
    ],
    breakingChanges: [],
    notes: 'provision CBWeek access and verified event grants'
  },
  '1.9.37': {
    version: '1.9.37',
    buildNumber: 202609052305,
    releaseDate: '2026-09-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.37 release'
  },
  '1.9.36': {
    version: '1.9.36',
    buildNumber: 202609042349,
    releaseDate: '2026-09-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add Hashpass email signature, fix wordmark contrast'
    ],
    bugfixes: [
      'correct outage-monitor healthy-indicator check and shell injection risk',
      'carry dist/server through the static-site artifact hand-off'
    ],
    breakingChanges: [],
    notes: 'add Hashpass email signature, fix wordmark contrast; correct outage-monitor healthy-indicator check and shell injection risk; carry dist/server through the static-site artifact hand-off'
  },
  '1.9.35': {
    version: '1.9.35',
    buildNumber: 202609041515,
    releaseDate: '2026-09-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.35 release'
  },
  '1.9.34': {
    version: '1.9.34',
    buildNumber: 202609040320,
    releaseDate: '2026-09-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'parse native-relayed magic-link fragment before classifying the callback',
      'drive PWA update modal off controllerchange, not dead SW postMessage wires'
    ],
    breakingChanges: [],
    notes: 'parse native-relayed magic-link fragment before classifying the callback; drive PWA update modal off controllerchange, not dead SW postMessage wires'
  },
  '1.9.33': {
    version: '1.9.33',
    buildNumber: 202609032013,
    releaseDate: '2026-09-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'send magic-link token_hash in the hash fragment, not query string'
    ],
    breakingChanges: [],
    notes: 'send magic-link token_hash in the hash fragment, not query string'
  },
  '1.9.32': {
    version: '1.9.32',
    buildNumber: 202609031900,
    releaseDate: '2026-09-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop emailing auto-consuming Supabase magic-link URLs'
    ],
    breakingChanges: [],
    notes: 'stop emailing auto-consuming Supabase magic-link URLs'
  },
  '1.9.31': {
    version: '1.9.31',
    buildNumber: 202609031700,
    releaseDate: '2026-09-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.9.31 release'
  },
  '1.9.30': {
    version: '1.9.30',
    buildNumber: 202609031619,
    releaseDate: '2026-09-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'deliver magic links through backend'
    ],
    breakingChanges: [],
    notes: 'deliver magic links through backend'
  },
  '1.9.29': {
    version: '1.9.29',
    buildNumber: 202609031240,
    releaseDate: '2026-09-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route passwordless callbacks safely'
    ],
    breakingChanges: [],
    notes: 'route passwordless callbacks safely'
  },
  '1.9.28': {
    version: '1.9.28',
    buildNumber: 202609031142,
    releaseDate: '2026-09-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route magic links around Better Auth'
    ],
    breakingChanges: [],
    notes: 'route magic links around Better Auth'
  },
  '1.9.27': {
    version: '1.9.27',
    buildNumber: 202609030135,
    releaseDate: '2026-09-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add past-edition speaker directory',
      'add demo programme and speakers',
      'grant courtesy passes on signup',
      'add CBWeek hero film',
      'provision Colombia Blockchain Week 2026 tenant'
    ],
    bugfixes: [
      'show countdown on hero films',
      'guard banner text contrast',
      'guard Web Lock during server export',
      'scope Poker feed refresh to Poker',
      'render event allies without repeats',
      'serialize Supabase session bootstrap',
      'rename CBWeek tenant and brand auth'
    ],
    breakingChanges: [],
    notes: 'add past-edition speaker directory; add demo programme and speakers; grant courtesy passes on signup; add CBWeek hero film; provision Colombia Blockchain Week 2026 tenant; show countdown on hero films; guard banner text contrast; guard Web Lock during server export; scope Poker feed refresh to Poker; render event allies without repeats; serialize Supabase session bootstrap; rename CBWeek tenant and brand auth'
  },
  '1.9.26': {
    version: '1.9.26',
    buildNumber: 202608251057,
    releaseDate: '2026-08-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route core through better auth'
    ],
    breakingChanges: [],
    notes: 'route core through better auth'
  },
  '1.9.25': {
    version: '1.9.25',
    buildNumber: 202608250926,
    releaseDate: '2026-08-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'repair magic links and simplify calendar actions'
    ],
    breakingChanges: [],
    notes: 'repair magic links and simplify calendar actions'
  },
  '1.9.24': {
    version: '1.9.24',
    buildNumber: 202608250709,
    releaseDate: '2026-08-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refresh Hashpass welcome experience',
      'add calendar links for sessions'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refresh Hashpass welcome experience; add calendar links for sessions'
  },
  '1.9.23': {
    version: '1.9.23',
    buildNumber: 202608250449,
    releaseDate: '2026-08-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'configure auth allies and QR validation'
    ],
    bugfixes: [
      'repair legacy email identities',
      'improve hero contrast and title response'
    ],
    breakingChanges: [],
    notes: 'configure auth allies and QR validation; repair legacy email identities; improve hero contrast and title response'
  },
  '1.9.22': {
    version: '1.9.22',
    buildNumber: 202608240157,
    releaseDate: '2026-08-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'protect demo crawlers and showcase event allies'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'protect demo crawlers and showcase event allies'
  },
  '1.9.21': {
    version: '1.9.21',
    buildNumber: 202608190321,
    releaseDate: '2026-08-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'target Android 16 (API 36) to meet Google Play\'s new requirement'
    ],
    breakingChanges: [],
    notes: 'target Android 16 (API 36) to meet Google Play\'s new requirement'
  },
  '1.9.20': {
    version: '1.9.20',
    buildNumber: 202608190213,
    releaseDate: '2026-08-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'staged, narrated loading state for the passes wallet'
    ],
    bugfixes: [
      'stale nativeVersion silently disabled native update detection'
    ],
    breakingChanges: [],
    notes: 'staged, narrated loading state for the passes wallet; stale nativeVersion silently disabled native update detection'
  },
  '1.9.19': {
    version: '1.9.19',
    buildNumber: 202608181949,
    releaseDate: '2026-08-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add standalone CHANGELOG.md for sdk and sdk-cli, starting at 0.1.0'
    ],
    bugfixes: [
      'sdk-cli-release\'s package-contents check globbed both tarballs at once'
    ],
    breakingChanges: [
      'rename @hashpass/sdk and @hashpass/sdk-cli to the @hashpass-tech scope'
    ],
    notes: 'add standalone CHANGELOG.md for sdk and sdk-cli, starting at 0.1.0; sdk-cli-release\'s package-contents check globbed both tarballs at once; rename @hashpass/sdk and @hashpass/sdk-cli to the @hashpass-tech scope'
  },
  '1.9.18': {
    version: '1.9.18',
    buildNumber: 202608180658,
    releaseDate: '2026-08-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stuck QR-approve screen, cut-off dashboard stat cards, local CORS gap'
    ],
    breakingChanges: [],
    notes: 'stuck QR-approve screen, cut-off dashboard stat cards, local CORS gap'
  },
  '1.9.17': {
    version: '1.9.17',
    buildNumber: 202608180457,
    releaseDate: '2026-08-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add standalone, unauthenticated Delete Account page'
    ],
    bugfixes: [
      'migrate legal pages off broken i18n, fix delete-account access, fix hero logo contrast'
    ],
    breakingChanges: [],
    notes: 'add standalone, unauthenticated Delete Account page; migrate legal pages off broken i18n, fix delete-account access, fix hero logo contrast'
  },
  '1.9.16': {
    version: '1.9.16',
    buildNumber: 202608180208,
    releaseDate: '2026-08-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      '90s wait countdown + fix deny/cancel not reaching the browser'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: '90s wait countdown + fix deny/cancel not reaching the browser'
  },
  '1.9.15': {
    version: '1.9.15',
    buildNumber: 202608180015,
    releaseDate: '2026-08-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'locale race, gateway-blip resilience, and club UX polish'
    ],
    breakingChanges: [],
    notes: 'locale race, gateway-blip resilience, and club UX polish'
  },
  '1.9.14': {
    version: '1.9.14',
    buildNumber: 202608171912,
    releaseDate: '2026-08-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'allow web approval requests'
    ],
    breakingChanges: [],
    notes: 'allow web approval requests'
  },
  '1.9.13': {
    version: '1.9.13',
    buildNumber: 202608171737,
    releaseDate: '2026-08-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'the actual root cause of "This link is missing information"'
    ],
    breakingChanges: [],
    notes: 'the actual root cause of "This link is missing information"'
  },
  '1.9.12': {
    version: '1.9.12',
    buildNumber: 202608171634,
    releaseDate: '2026-08-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'wire EXPO_PUBLIC_LINKS_API_BASE_URL into the hashpass-web build',
      'retry Lambda updates on ResourceConflictException'
    ],
    breakingChanges: [],
    notes: 'wire EXPO_PUBLIC_LINKS_API_BASE_URL into the hashpass-web build; retry Lambda updates on ResourceConflictException'
  },
  '1.9.11': {
    version: '1.9.11',
    buildNumber: 202608170914,
    releaseDate: '2026-08-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'wire hpass.id, hashpass.link, and hashp.link onto one QR redirect service'
    ],
    bugfixes: [
      'wire EXPO_PUBLIC_LINKS_API_BASE_URL into the Android release workflow',
      '"Sign in using the web app" could open /auth/connect with no challengeId'
    ],
    breakingChanges: [],
    notes: 'wire hpass.id, hashpass.link, and hashp.link onto one QR redirect service; wire EXPO_PUBLIC_LINKS_API_BASE_URL into the Android release workflow; "Sign in using the web app" could open /auth/connect with no challengeId'
  },
  '1.9.10': {
    version: '1.9.10',
    buildNumber: 202608170751,
    releaseDate: '2026-08-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'match hashpass.club\'s locale when opening the connect flow',
      'brand the sign-in QR code the same way as the /qr showcase'
    ],
    bugfixes: [
      'navbar logo/links washed out on light-mode pages without a hero',
      'QR login broken in production (missing linksApiBaseUrl), replace ambiguous sign-in button with explicit web/Android choices'
    ],
    breakingChanges: [],
    notes: 'match hashpass.club\'s locale when opening the connect flow; brand the sign-in QR code the same way as the /qr showcase; navbar logo/links washed out on light-mode pages without a hero; QR login broken in production (missing linksApiBaseUrl), replace ambiguous sign-in button with explicit web/Android choices'
  },
  '1.9.9': {
    version: '1.9.9',
    buildNumber: 202608170453,
    releaseDate: '2026-08-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop unauthenticated users from landing on the dashboard, rebuild event-info page'
    ],
    breakingChanges: [],
    notes: 'stop unauthenticated users from landing on the dashboard, rebuild event-info page'
  },
  '1.9.8': {
    version: '1.9.8',
    buildNumber: 202608170346,
    releaseDate: '2026-08-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'explorer stats card fixes, morphicons pilot, unified slider progress bar'
    ],
    bugfixes: [
      'annotate QRScanner onRawScan param type'
    ],
    breakingChanges: [],
    notes: 'explorer stats card fixes, morphicons pilot, unified slider progress bar; annotate QRScanner onRawScan param type'
  },
  '1.9.7': {
    version: '1.9.7',
    buildNumber: 202608170030,
    releaseDate: '2026-08-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'correct BSL/core Supabase project swap in hashpass-web\'s tfvars example'
    ],
    breakingChanges: [],
    notes: 'correct BSL/core Supabase project swap in hashpass-web\'s tfvars example'
  },
  '1.9.6': {
    version: '1.9.6',
    buildNumber: 202608162310,
    releaseDate: '2026-08-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add database-first source ingestion'
    ],
    bugfixes: [
      'harden database ingestion rollout'
    ],
    breakingChanges: [],
    notes: 'add database-first source ingestion; harden database ingestion rollout'
  },
  '1.9.5': {
    version: '1.9.5',
    buildNumber: 202608162155,
    releaseDate: '2026-08-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'self-hosted Autodiscover responder for hashpass.tech'
    ],
    bugfixes: [
      'address 9 of 15 open CodeQL error-severity findings',
      'add missing path filter to criptolatinfest\'s CodePipeline'
    ],
    breakingChanges: [],
    notes: 'self-hosted Autodiscover responder for hashpass.tech; address 9 of 15 open CodeQL error-severity findings; add missing path filter to criptolatinfest\'s CodePipeline'
  },
  '1.9.4': {
    version: '1.9.4',
    buildNumber: 202608160518,
    releaseDate: '2026-08-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop missing Supabase config from crashing the entire site'
    ],
    breakingChanges: [],
    notes: 'stop missing Supabase config from crashing the entire site'
  },
  '1.9.3': {
    version: '1.9.3',
    buildNumber: 202608160200,
    releaseDate: '2026-08-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'guard WebGL shader background against context creation failure'
    ],
    breakingChanges: [],
    notes: 'guard WebGL shader background against context creation failure'
  },
  '1.9.2': {
    version: '1.9.2',
    buildNumber: 202608151955,
    releaseDate: '2026-08-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add QR link lifecycle controls',
      'expand club experience and QR links'
    ],
    bugfixes: [
      'align club settings control with avatar'
    ],
    breakingChanges: [],
    notes: 'add QR link lifecycle controls; expand club experience and QR links; align club settings control with avatar'
  },
  '1.9.1': {
    version: '1.9.1',
    buildNumber: 202608151856,
    releaseDate: '2026-08-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'expand club experience and QR links'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'expand club experience and QR links'
  },
  '1.9.0': {
    version: '1.9.0',
    buildNumber: 202608150149,
    releaseDate: '2026-08-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add HashPass Auth (QR login) end-to-end',
      'expand global event discovery',
      'auto-provision criptolatinfest general pass on signup',
      'add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185)',
      'onboard CriptoLatinFest as a demo-mode tenant'
    ],
    bugfixes: [
      'address review findings — third-party cookies, QR origin, approve race, setSession errors',
      'resolve @hashpass/sdk in Jest via source, not a CI-absent dist build',
      'make HashPass Auth resolvable in Metro/Jest and add a local dev server',
      'update tests and docs for the split patches/*/*.patch glob',
      'untrack accidentally-committed assets/ again',
      'repoint patches/*.patch globs at the new split layout',
      'point stale artifacts/openproof and patches refs at new paths',
      'untrack accidentally-committed unrelated in-progress files',
      'handle squash/rebase merges in release-tag-on-merge sync',
      'reconcile discovery-scope edge cases, add coverage',
      'annotate WalletPass callback param for isolated typecheck',
      'crash on brand-mark tap, tenant pass/event leakage',
      'fail fast for unavailable EC2 release runner',
      'isolate tenant event integrations',
      'show event reload feedback',
      'hide landing event banner ctas',
      'render event reload glyph',
      'add missing legacy bsl_speakers columns to bsl-development',
      'follow transitive @hashpass/* imports in typecheck-changed sandbox',
      'circuit-break Supabase calls and back off Realtime/polling on failures',
      'stop leaking BSL branding into other whitelabel tenants'
    ],
    breakingChanges: [],
    notes: 'add HashPass Auth (QR login) end-to-end; expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; address review findings — third-party cookies, QR origin, approve race, setSession errors; resolve @hashpass/sdk in Jest via source, not a CI-absent dist build; make HashPass Auth resolvable in Metro/Jest and add a local dev server; update tests and docs for the split patches/*/*.patch glob; untrack accidentally-committed assets/ again; repoint patches/*.patch globs at the new split layout; point stale artifacts/openproof and patches refs at new paths; untrack accidentally-committed unrelated in-progress files; handle squash/rebase merges in release-tag-on-merge sync; reconcile discovery-scope edge cases, add coverage; annotate WalletPass callback param for isolated typecheck; crash on brand-mark tap, tenant pass/event leakage; fail fast for unavailable EC2 release runner; isolate tenant event integrations; show event reload feedback; hide landing event banner ctas; render event reload glyph; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants'
  },
  '1.8.344': {
    version: '1.8.344',
    buildNumber: 202608142238,
    releaseDate: '2026-08-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'expand global event discovery',
      'auto-provision criptolatinfest general pass on signup',
      'add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185)',
      'onboard CriptoLatinFest as a demo-mode tenant'
    ],
    bugfixes: [
      'repoint patches/*.patch globs at the new split layout',
      'point stale artifacts/openproof and patches refs at new paths',
      'untrack accidentally-committed unrelated in-progress files',
      'handle squash/rebase merges in release-tag-on-merge sync',
      'reconcile discovery-scope edge cases, add coverage',
      'annotate WalletPass callback param for isolated typecheck',
      'crash on brand-mark tap, tenant pass/event leakage',
      'fail fast for unavailable EC2 release runner',
      'isolate tenant event integrations',
      'show event reload feedback',
      'hide landing event banner ctas',
      'render event reload glyph',
      'add missing legacy bsl_speakers columns to bsl-development',
      'follow transitive @hashpass/* imports in typecheck-changed sandbox',
      'circuit-break Supabase calls and back off Realtime/polling on failures',
      'stop leaking BSL branding into other whitelabel tenants'
    ],
    breakingChanges: [],
    notes: 'expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; repoint patches/*.patch globs at the new split layout; point stale artifacts/openproof and patches refs at new paths; untrack accidentally-committed unrelated in-progress files; handle squash/rebase merges in release-tag-on-merge sync; reconcile discovery-scope edge cases, add coverage; annotate WalletPass callback param for isolated typecheck; crash on brand-mark tap, tenant pass/event leakage; fail fast for unavailable EC2 release runner; isolate tenant event integrations; show event reload feedback; hide landing event banner ctas; render event reload glyph; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants'
  },
  '1.8.343': {
    version: '1.8.343',
    buildNumber: 202608142217,
    releaseDate: '2026-08-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'expand global event discovery',
      'auto-provision criptolatinfest general pass on signup',
      'add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185)',
      'onboard CriptoLatinFest as a demo-mode tenant'
    ],
    bugfixes: [
      'handle squash/rebase merges in release-tag-on-merge sync',
      'reconcile discovery-scope edge cases, add coverage',
      'annotate WalletPass callback param for isolated typecheck',
      'crash on brand-mark tap, tenant pass/event leakage',
      'fail fast for unavailable EC2 release runner',
      'isolate tenant event integrations',
      'show event reload feedback',
      'hide landing event banner ctas',
      'render event reload glyph',
      'add missing legacy bsl_speakers columns to bsl-development',
      'follow transitive @hashpass/* imports in typecheck-changed sandbox',
      'circuit-break Supabase calls and back off Realtime/polling on failures',
      'stop leaking BSL branding into other whitelabel tenants'
    ],
    breakingChanges: [],
    notes: 'expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; handle squash/rebase merges in release-tag-on-merge sync; reconcile discovery-scope edge cases, add coverage; annotate WalletPass callback param for isolated typecheck; crash on brand-mark tap, tenant pass/event leakage; fail fast for unavailable EC2 release runner; isolate tenant event integrations; show event reload feedback; hide landing event banner ctas; render event reload glyph; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants'
  },
  '1.8.342': {
    version: '1.8.342',
    buildNumber: 202608141958,
    releaseDate: '2026-08-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'expand global event discovery',
      'auto-provision criptolatinfest general pass on signup',
      'add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185)',
      'onboard CriptoLatinFest as a demo-mode tenant'
    ],
    bugfixes: [
      'annotate WalletPass callback param for isolated typecheck',
      'crash on brand-mark tap, tenant pass/event leakage',
      'fail fast for unavailable EC2 release runner',
      'isolate tenant event integrations',
      'show event reload feedback',
      'hide landing event banner ctas',
      'render event reload glyph',
      'add missing legacy bsl_speakers columns to bsl-development',
      'follow transitive @hashpass/* imports in typecheck-changed sandbox',
      'circuit-break Supabase calls and back off Realtime/polling on failures',
      'stop leaking BSL branding into other whitelabel tenants'
    ],
    breakingChanges: [],
    notes: 'expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; annotate WalletPass callback param for isolated typecheck; crash on brand-mark tap, tenant pass/event leakage; fail fast for unavailable EC2 release runner; isolate tenant event integrations; show event reload feedback; hide landing event banner ctas; render event reload glyph; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants'
  },
  '1.8.341': {
    version: '1.8.341',
    buildNumber: 202608141144,
    releaseDate: '2026-08-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'expand global event discovery',
      'auto-provision criptolatinfest general pass on signup',
      'add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185)',
      'onboard CriptoLatinFest as a demo-mode tenant'
    ],
    bugfixes: [
      'add missing legacy bsl_speakers columns to bsl-development',
      'follow transitive @hashpass/* imports in typecheck-changed sandbox',
      'circuit-break Supabase calls and back off Realtime/polling on failures',
      'stop leaking BSL branding into other whitelabel tenants'
    ],
    breakingChanges: [],
    notes: 'expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants'
  },
  '1.8.340': {
    version: '1.8.340',
    buildNumber: 202608130445,
    releaseDate: '2026-08-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'secure event room chat and presence'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'secure event room chat and presence'
  },
  '1.8.339': {
    version: '1.8.339',
    buildNumber: 202608130036,
    releaseDate: '2026-08-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'secure pass provisioning and explorer filters'
    ],
    breakingChanges: [],
    notes: 'secure pass provisioning and explorer filters'
  },
  '1.8.338': {
    version: '1.8.338',
    buildNumber: 202608130010,
    releaseDate: '2026-08-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'rework explorer and harden pass backend'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'rework explorer and harden pass backend'
  },
  '1.8.337': {
    version: '1.8.337',
    buildNumber: 202608120325,
    releaseDate: '2026-08-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'upgrade internal diagram animations',
      'translate the page into all 6 locales, add language + theme controls',
      'add real narration audio and audio-validated subtitle timing',
      'add icon badges to all label cards; fix aliased-import stub bug'
    ],
    bugfixes: [
      'restore dev\'s meeting_chat_messages RLS + fix root-cause meetings gap',
      'drop 8 confirmed-dead tables from core prod, BSL prod, and dev',
      'enable RLS on legacy directus_* tables in dev',
      'fix stray divider bar bleeding into badge and dropdown rows',
      'match the language dropdown to landing\'s Navbar exactly',
      'serve the walkthrough video from S3 instead of a gitignored local path',
      'visible logo, proper ARKIV badge, real video embed, generic event names',
      'fix club-web dev:all 404 caused by symlinked app dir',
      'address codex review + add real logo/brand assets to video',
      'generate OpenProof binary assets outside git (#178)',
      'use the same favicon as the HASHPASS mobile app',
      'sync core\'s own SUPABASE_SERVICE_ROLE_KEY on every deploy',
      'revert timeout_in_minutes, invalid for Build-category actions'
    ],
    breakingChanges: [],
    notes: 'upgrade internal diagram animations; translate the page into all 6 locales, add language + theme controls; add real narration audio and audio-validated subtitle timing; add icon badges to all label cards; fix aliased-import stub bug; restore dev\'s meeting_chat_messages RLS + fix root-cause meetings gap; drop 8 confirmed-dead tables from core prod, BSL prod, and dev; enable RLS on legacy directus_* tables in dev; fix stray divider bar bleeding into badge and dropdown rows; match the language dropdown to landing\'s Navbar exactly; serve the walkthrough video from S3 instead of a gitignored local path; visible logo, proper ARKIV badge, real video embed, generic event names; fix club-web dev:all 404 caused by symlinked app dir; address codex review + add real logo/brand assets to video; generate OpenProof binary assets outside git (#178); use the same favicon as the HASHPASS mobile app; sync core\'s own SUPABASE_SERVICE_ROLE_KEY on every deploy; revert timeout_in_minutes, invalid for Build-category actions'
  },
  '1.8.336': {
    version: '1.8.336',
    buildNumber: 202608101526,
    releaseDate: '2026-08-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'upgrade internal diagram animations',
      'translate the page into all 6 locales, add language + theme controls',
      'add real narration audio and audio-validated subtitle timing',
      'add icon badges to all label cards; fix aliased-import stub bug'
    ],
    bugfixes: [
      'fix stray divider bar bleeding into badge and dropdown rows',
      'match the language dropdown to landing\'s Navbar exactly',
      'serve the walkthrough video from S3 instead of a gitignored local path',
      'visible logo, proper ARKIV badge, real video embed, generic event names',
      'fix club-web dev:all 404 caused by symlinked app dir',
      'address codex review + add real logo/brand assets to video',
      'generate OpenProof binary assets outside git (#178)',
      'use the same favicon as the HASHPASS mobile app',
      'sync core\'s own SUPABASE_SERVICE_ROLE_KEY on every deploy',
      'revert timeout_in_minutes, invalid for Build-category actions'
    ],
    breakingChanges: [],
    notes: 'upgrade internal diagram animations; translate the page into all 6 locales, add language + theme controls; add real narration audio and audio-validated subtitle timing; add icon badges to all label cards; fix aliased-import stub bug; fix stray divider bar bleeding into badge and dropdown rows; match the language dropdown to landing\'s Navbar exactly; serve the walkthrough video from S3 instead of a gitignored local path; visible logo, proper ARKIV badge, real video embed, generic event names; fix club-web dev:all 404 caused by symlinked app dir; address codex review + add real logo/brand assets to video; generate OpenProof binary assets outside git (#178); use the same favicon as the HASHPASS mobile app; sync core\'s own SUPABASE_SERVICE_ROLE_KEY on every deploy; revert timeout_in_minutes, invalid for Build-category actions'
  },
  '1.8.335': {
    version: '1.8.335',
    buildNumber: 202608100946,
    releaseDate: '2026-08-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'generate OpenProof binary assets outside git (#178)',
      'use the same favicon as the HASHPASS mobile app',
      'sync core\'s own SUPABASE_SERVICE_ROLE_KEY on every deploy',
      'revert timeout_in_minutes, invalid for Build-category actions'
    ],
    breakingChanges: [],
    notes: 'generate OpenProof binary assets outside git (#178); use the same favicon as the HASHPASS mobile app; sync core\'s own SUPABASE_SERVICE_ROLE_KEY on every deploy; revert timeout_in_minutes, invalid for Build-category actions'
  },
  '1.8.334': {
    version: '1.8.334',
    buildNumber: 202608062055,
    releaseDate: '2026-08-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'smart app-open fallback in SignInModal; fix dev-site OOM'
    ],
    bugfixes: [
      'correct tenant Supabase refs enforced by propagate-env/sync-env',
      'make migration history bootstrappable from a blank database'
    ],
    breakingChanges: [],
    notes: 'smart app-open fallback in SignInModal; fix dev-site OOM; correct tenant Supabase refs enforced by propagate-env/sync-env; make migration history bootstrappable from a blank database'
  },
  '1.8.333': {
    version: '1.8.333',
    buildNumber: 202608061413,
    releaseDate: '2026-08-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.8.333 release'
  },
  '1.8.332': {
    version: '1.8.332',
    buildNumber: 202608061312,
    releaseDate: '2026-08-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'fall back to primary sender when Infisical resolution throws',
      'deploy dev site through hybrid build'
    ],
    breakingChanges: [],
    notes: 'fall back to primary sender when Infisical resolution throws; deploy dev site through hybrid build'
  },
  '1.8.331': {
    version: '1.8.331',
    buildNumber: 202608061222,
    releaseDate: '2026-08-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'promote HashPass builds to CodeBuild',
      'stage HashPass dev builds on CodeBuild',
      'make dev BSL CodeBuild primary'
    ],
    bugfixes: [
      'guard fallback worker bootstrap payloads'
    ],
    breakingChanges: [],
    notes: 'promote HashPass builds to CodeBuild; stage HashPass dev builds on CodeBuild; make dev BSL CodeBuild primary; guard fallback worker bootstrap payloads'
  },
  '1.8.330': {
    version: '1.8.330',
    buildNumber: 202608061110,
    releaseDate: '2026-08-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop idle BSL build workers',
      'require approval for persistent workers',
      'throttle public API traffic'
    ],
    breakingChanges: [],
    notes: 'stop idle BSL build workers; require approval for persistent workers; throttle public API traffic'
  },
  '1.8.329': {
    version: '1.8.329',
    buildNumber: 202608061023,
    releaseDate: '2026-08-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'fast-path the Supabase bridge for returning users',
      'add missing index.docs.gettingStarted.seeDemo translation'
    ],
    breakingChanges: [],
    notes: 'fast-path the Supabase bridge for returning users; add missing index.docs.gettingStarted.seeDemo translation'
  },
  '1.8.328': {
    version: '1.8.328',
    buildNumber: 202608060911,
    releaseDate: '2026-08-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'dual-sender welcome email + Infisical-backed secondary secrets'
    ],
    bugfixes: [
      'avoid closure-narrowing false positive on welcome logo cache',
      'typecheck-changed.mjs against each package\'s own tsconfig'
    ],
    breakingChanges: [],
    notes: 'dual-sender welcome email + Infisical-backed secondary secrets; avoid closure-narrowing false positive on welcome logo cache; typecheck-changed.mjs against each package\'s own tsconfig'
  },
  '1.8.327': {
    version: '1.8.327',
    buildNumber: 202608060731,
    releaseDate: '2026-08-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refine Club hero and install flow'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refine Club hero and install flow'
  },
  '1.8.326': {
    version: '1.8.326',
    buildNumber: 202608051651,
    releaseDate: '2026-08-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'map live timer icon on web'
    ],
    breakingChanges: [],
    notes: 'map live timer icon on web'
  },
  '1.8.325': {
    version: '1.8.325',
    buildNumber: 202608050353,
    releaseDate: '2026-08-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'keep brand logo readable in light mode'
    ],
    breakingChanges: [],
    notes: 'keep brand logo readable in light mode'
  },
  '1.8.324': {
    version: '1.8.324',
    buildNumber: 202608050327,
    releaseDate: '2026-08-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'restore pass and schedule flows'
    ],
    breakingChanges: [],
    notes: 'restore pass and schedule flows'
  },
  '1.8.323': {
    version: '1.8.323',
    buildNumber: 202608042307,
    releaseDate: '2026-08-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'fill responsive table and reload'
    ],
    breakingChanges: [],
    notes: 'fill responsive table and reload'
  },
  '1.8.322': {
    version: '1.8.322',
    buildNumber: 202608042044,
    releaseDate: '2026-08-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'persist and refresh pass edits'
    ],
    breakingChanges: [],
    notes: 'persist and refresh pass edits'
  },
  '1.8.321': {
    version: '1.8.321',
    buildNumber: 202608040946,
    releaseDate: '2026-08-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'select BSL project for local event APIs'
    ],
    breakingChanges: [],
    notes: 'select BSL project for local event APIs'
  },
  '1.8.320': {
    version: '1.8.320',
    buildNumber: 202608040913,
    releaseDate: '2026-08-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'use red-accent white hero logo',
      'map hero to white wordmark asset',
      'keep hero wordmark high contrast',
      'use white hero wordmark in light mode',
      'bundle landing carousel logos'
    ],
    breakingChanges: [],
    notes: 'use red-accent white hero logo; map hero to white wordmark asset; keep hero wordmark high contrast; use white hero wordmark in light mode; bundle landing carousel logos'
  },
  '1.8.319': {
    version: '1.8.319',
    buildNumber: 202608040740,
    releaseDate: '2026-08-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refine shareable agenda workflow',
      'branded per-day shareable agenda image + full share sheet',
      '"Share my day" live schedule link',
      'agenda type legend, My Schedule status filter, meeting-request link, favorites counter',
      'consistent My Schedule cards + search, translate type badges',
      'add "View in agenda" link on My Schedule item cards',
      'add refresh button to Event Agenda screen',
      'add Collapse all button to My Schedule'
    ],
    bugfixes: [
      'My Schedule collapse toggle, search auto-expand, sticky share',
      'translate CONFIRMED/TENTATIVE badge on My Schedule cards',
      'agenda times rendered in wrong timezone; sync chile2026 data',
      'stop My Schedule suggestions bleeding one item across hours',
      'remove stale placeholder workshop items from agenda',
      'agenda confirm/unconfirm read-write identity mismatch + UX'
    ],
    breakingChanges: [],
    notes: 'refine shareable agenda workflow; branded per-day shareable agenda image + full share sheet; "Share my day" live schedule link; agenda type legend, My Schedule status filter, meeting-request link, favorites counter; consistent My Schedule cards + search, translate type badges; add "View in agenda" link on My Schedule item cards; add refresh button to Event Agenda screen; add Collapse all button to My Schedule; My Schedule collapse toggle, search auto-expand, sticky share; translate CONFIRMED/TENTATIVE badge on My Schedule cards; agenda times rendered in wrong timezone; sync chile2026 data; stop My Schedule suggestions bleeding one item across hours; remove stale placeholder workshop items from agenda; agenda confirm/unconfirm read-write identity mismatch + UX'
  },
  '1.8.318': {
    version: '1.8.318',
    buildNumber: 202608040404,
    releaseDate: '2026-08-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'distinguish "no auth payload" from "exchange failed" in magic-link errors'
    ],
    breakingChanges: [],
    notes: 'distinguish "no auth payload" from "exchange failed" in magic-link errors'
  },
  '1.8.317': {
    version: '1.8.317',
    buildNumber: 202608040249,
    releaseDate: '2026-08-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop mislabeling web update-checks as Play Store, add a real native update modal'
    ],
    breakingChanges: [],
    notes: 'stop mislabeling web update-checks as Play Store, add a real native update modal'
  },
  '1.8.316': {
    version: '1.8.316',
    buildNumber: 202608040129,
    releaseDate: '2026-08-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'make /demo publicly reachable on both hashpass.tech and bsl.hashpass.tech'
    ],
    breakingChanges: [],
    notes: 'make /demo publicly reachable on both hashpass.tech and bsl.hashpass.tech'
  },
  '1.8.315': {
    version: '1.8.315',
    buildNumber: 202608031846,
    releaseDate: '2026-08-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'redirect immediately after logout'
    ],
    breakingChanges: [],
    notes: 'redirect immediately after logout'
  },
  '1.8.314': {
    version: '1.8.314',
    buildNumber: 202608030537,
    releaseDate: '2026-08-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add admin matchmaking and email campaigns'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add admin matchmaking and email campaigns'
  },
  '1.8.313': {
    version: '1.8.313',
    buildNumber: 202608030359,
    releaseDate: '2026-08-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'brand event emails with regional BSL logos'
    ],
    bugfixes: [
      'configure Lingui version translations',
      'publish email branding assets reliably'
    ],
    breakingChanges: [],
    notes: 'brand event emails with regional BSL logos; configure Lingui version translations; publish email branding assets reliably'
  },
  '1.8.312': {
    version: '1.8.312',
    buildNumber: 202608030119,
    releaseDate: '2026-08-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'notify both meeting participants by email',
      'organize notifications by inbox',
      'add emoji chat composer',
      'end-to-end encrypted persistent meeting chat, replacing broadcast-only messaging',
      'escalate critical notifications by email',
      'per-day tabs in the meeting slot picker',
      'refresh notifications and email meeting updates'
    ],
    bugfixes: [
      'refresh chats from live broadcasts',
      'submit web chat messages on enter',
      'deliver meeting chats in realtime',
      'show current speaker request status',
      'safely sync transactional mail settings',
      'deliver meeting emails reliably',
      'support critical email template previews',
      'use dedicated transactional email provider',
      'retain meeting request identity resolution'
    ],
    breakingChanges: [],
    notes: 'notify both meeting participants by email; organize notifications by inbox; add emoji chat composer; end-to-end encrypted persistent meeting chat, replacing broadcast-only messaging; escalate critical notifications by email; per-day tabs in the meeting slot picker; refresh notifications and email meeting updates; refresh chats from live broadcasts; submit web chat messages on enter; deliver meeting chats in realtime; show current speaker request status; safely sync transactional mail settings; deliver meeting emails reliably; support critical email template previews; use dedicated transactional email provider; retain meeting request identity resolution'
  },
  '1.8.311': {
    version: '1.8.311',
    buildNumber: 202608030059,
    releaseDate: '2026-08-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'organize notifications by inbox',
      'add emoji chat composer',
      'end-to-end encrypted persistent meeting chat, replacing broadcast-only messaging',
      'escalate critical notifications by email',
      'per-day tabs in the meeting slot picker',
      'refresh notifications and email meeting updates'
    ],
    bugfixes: [
      'refresh chats from live broadcasts',
      'submit web chat messages on enter',
      'deliver meeting chats in realtime',
      'show current speaker request status',
      'safely sync transactional mail settings',
      'deliver meeting emails reliably',
      'support critical email template previews',
      'use dedicated transactional email provider',
      'retain meeting request identity resolution'
    ],
    breakingChanges: [],
    notes: 'organize notifications by inbox; add emoji chat composer; end-to-end encrypted persistent meeting chat, replacing broadcast-only messaging; escalate critical notifications by email; per-day tabs in the meeting slot picker; refresh notifications and email meeting updates; refresh chats from live broadcasts; submit web chat messages on enter; deliver meeting chats in realtime; show current speaker request status; safely sync transactional mail settings; deliver meeting emails reliably; support critical email template previews; use dedicated transactional email provider; retain meeting request identity resolution'
  },
  '1.8.310': {
    version: '1.8.310',
    buildNumber: 202608022313,
    releaseDate: '2026-08-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refresh notifications and email meeting updates'
    ],
    bugfixes: [
      'retain meeting request identity resolution'
    ],
    breakingChanges: [],
    notes: 'refresh notifications and email meeting updates; retain meeting request identity resolution'
  },
  '1.8.309': {
    version: '1.8.309',
    buildNumber: 202608022149,
    releaseDate: '2026-08-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'repair the meeting-booking pipeline end to end, add decline reason'
    ],
    breakingChanges: [],
    notes: 'repair the meeting-booking pipeline end to end, add decline reason'
  },
  '1.8.308': {
    version: '1.8.308',
    buildNumber: 202608021925,
    releaseDate: '2026-08-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'improve admin pass and user management'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'improve admin pass and user management'
  },
  '1.8.307': {
    version: '1.8.307',
    buildNumber: 202608021751,
    releaseDate: '2026-08-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'improve networking request details',
      'guard notification route params'
    ],
    breakingChanges: [],
    notes: 'improve networking request details; guard notification route params'
  },
  '1.8.306': {
    version: '1.8.306',
    buildNumber: 202608020536,
    releaseDate: '2026-08-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.8.306 release'
  },
  '1.8.305': {
    version: '1.8.305',
    buildNumber: 202608020454,
    releaseDate: '2026-08-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'configure event pass tiers'
    ],
    bugfixes: [
      'render pass identifiers and copy icon',
      'open pending speaker requests',
      'refresh wallet pass usage',
      'silence QR rendering diagnostics',
      'scope BSL admin tiers and slots',
      'load selected event pass details',
      'restore legacy pass numbers',
      'open linked event meeting requests',
      'consume pass limits on meeting requests',
      'apply event pass tiers consistently',
      'refresh meeting request notifications',
      'verify email before speaker grants',
      'localize pass detail comparison',
      'restore admin bundle compilation'
    ],
    breakingChanges: [],
    notes: 'configure event pass tiers; render pass identifiers and copy icon; open pending speaker requests; refresh wallet pass usage; silence QR rendering diagnostics; scope BSL admin tiers and slots; load selected event pass details; restore legacy pass numbers; open linked event meeting requests; consume pass limits on meeting requests; apply event pass tiers consistently; refresh meeting request notifications; verify email before speaker grants; localize pass detail comparison; restore admin bundle compilation'
  },
  '1.8.304': {
    version: '1.8.304',
    buildNumber: 202608020326,
    releaseDate: '2026-08-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'configure event pass tiers',
      'filter and prioritize active speakers',
      'manage speaker roles from admin profiles'
    ],
    bugfixes: [
      'restore admin bundle compilation',
      'guard profile hydration against null users',
      'prevent web raw text nodes',
      'align meeting notifications with auth users',
      'wait for profile roles before fallback',
      'make admin tab overflow actionable',
      'scroll admin tabs horizontally',
      'preserve active speaker ordering',
      'align meeting requests with auth identities'
    ],
    breakingChanges: [],
    notes: 'configure event pass tiers; filter and prioritize active speakers; manage speaker roles from admin profiles; restore admin bundle compilation; guard profile hydration against null users; prevent web raw text nodes; align meeting notifications with auth users; wait for profile roles before fallback; make admin tab overflow actionable; scroll admin tabs horizontally; preserve active speaker ordering; align meeting requests with auth identities'
  },
  '1.8.303': {
    version: '1.8.303',
    buildNumber: 202608020243,
    releaseDate: '2026-08-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'filter and prioritize active speakers',
      'manage speaker roles from admin profiles'
    ],
    bugfixes: [
      'wait for profile roles before fallback',
      'make admin tab overflow actionable',
      'scroll admin tabs horizontally',
      'preserve active speaker ordering',
      'align meeting requests with auth identities'
    ],
    breakingChanges: [],
    notes: 'filter and prioritize active speakers; manage speaker roles from admin profiles; wait for profile roles before fallback; make admin tab overflow actionable; scroll admin tabs horizontally; preserve active speaker ordering; align meeting requests with auth identities'
  },
  '1.8.302': {
    version: '1.8.302',
    buildNumber: 202608020044,
    releaseDate: '2026-08-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'recover web pass sessions'
    ],
    breakingChanges: [],
    notes: 'recover web pass sessions'
  },
  '1.8.301': {
    version: '1.8.301',
    buildNumber: 202608012213,
    releaseDate: '2026-08-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'retry worker bootstrap over ipv4',
      'use canonical identities for meetings',
      'isolate and harden pipeline workers'
    ],
    breakingChanges: [],
    notes: 'retry worker bootstrap over ipv4; use canonical identities for meetings; isolate and harden pipeline workers'
  },
  '1.8.300': {
    version: '1.8.300',
    buildNumber: 202608011944,
    releaseDate: '2026-08-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'claim speaker profiles after verified signup'
    ],
    bugfixes: [
      'route BSL web API calls to tenant'
    ],
    breakingChanges: [],
    notes: 'claim speaker profiles after verified signup; route BSL web API calls to tenant'
  },
  '1.8.299': {
    version: '1.8.299',
    buildNumber: 202608011832,
    releaseDate: '2026-08-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'restore Chile agenda data'
    ],
    breakingChanges: [],
    notes: 'restore Chile agenda data'
  },
  '1.8.298': {
    version: '1.8.298',
    buildNumber: 202608011546,
    releaseDate: '2026-08-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'refine dashboard drawer branding'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'refine dashboard drawer branding'
  },
  '1.8.297': {
    version: '1.8.297',
    buildNumber: 202608010524,
    releaseDate: '2026-08-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'the CI-commit-injection fix was ineffective for hashpass.tech too',
      'parse escaped apostrophes when regenerating versions.json',
      'propagate the CodeStar source revision to the BSL EC2 worker'
    ],
    breakingChanges: [],
    notes: 'the CI-commit-injection fix was ineffective for hashpass.tech too; parse escaped apostrophes when regenerating versions.json; propagate the CodeStar source revision to the BSL EC2 worker'
  },
  '1.8.295': {
    version: '1.8.295',
    buildNumber: 202608010459,
    releaseDate: '2026-08-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'inject the real deployed commit into BSL\'s bundle too'
    ],
    breakingChanges: [],
    notes: 'inject the real deployed commit into BSL\'s bundle too'
  },
  '1.8.294': {
    version: '1.8.294',
    buildNumber: 202608010325,
    releaseDate: '2026-08-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.8.294 release'
  },
  '1.8.293': {
    version: '1.8.293',
    buildNumber: 202608010220,
    releaseDate: '2026-08-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop release:promote from skipping git-info.json regeneration',
      'whitelist _hpv query param as CloudFront cache key on hashpass.tech'
    ],
    breakingChanges: [],
    notes: 'stop release:promote from skipping git-info.json regeneration; whitelist _hpv query param as CloudFront cache key on hashpass.tech'
  },
  '1.8.292': {
    version: '1.8.292',
    buildNumber: 202608010131,
    releaseDate: '2026-08-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'make update-modal reload guarantee a fresh bundle'
    ],
    breakingChanges: [],
    notes: 'make update-modal reload guarantee a fresh bundle'
  },
  '1.8.291': {
    version: '1.8.291',
    buildNumber: 202607302034,
    releaseDate: '2026-07-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'run periodic version checks even while the user stays active'
    ],
    breakingChanges: [],
    notes: 'run periodic version checks even while the user stays active'
  },
  '1.8.290': {
    version: '1.8.290',
    buildNumber: 202607301604,
    releaseDate: '2026-07-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'type the onPassesLoaded callback param in PassesDisplayBoundary'
    ],
    breakingChanges: [],
    notes: 'type the onPassesLoaded callback param in PassesDisplayBoundary'
  },
  '1.8.289': {
    version: '1.8.289',
    buildNumber: 202607300838,
    releaseDate: '2026-07-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'guard dashboard translations',
      'add cross-platform Hashpass support SDK'
    ],
    bugfixes: [
      'clear release typecheck errors',
      'preserve SDK cancellation and publish paths',
      'open club legal links in new tab',
      'link club legal pages',
      'enable pnpm before club pages build'
    ],
    breakingChanges: [],
    notes: 'guard dashboard translations; add cross-platform Hashpass support SDK; clear release typecheck errors; preserve SDK cancellation and publish paths; open club legal links in new tab; link club legal pages; enable pnpm before club pages build'
  },
  '1.8.288': {
    version: '1.8.288',
    buildNumber: 202607300837,
    releaseDate: '2026-07-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'guard dashboard translations',
      'add cross-platform Hashpass support SDK'
    ],
    bugfixes: [
      'clear release typecheck errors',
      'preserve SDK cancellation and publish paths',
      'open club legal links in new tab',
      'link club legal pages',
      'enable pnpm before club pages build'
    ],
    breakingChanges: [],
    notes: 'guard dashboard translations; add cross-platform Hashpass support SDK; clear release typecheck errors; preserve SDK cancellation and publish paths; open club legal links in new tab; link club legal pages; enable pnpm before club pages build'
  },
  '1.8.287': {
    version: '1.8.287',
    buildNumber: 202607300821,
    releaseDate: '2026-07-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'guard dashboard translations',
      'add cross-platform Hashpass support SDK'
    ],
    bugfixes: [
      'open club legal links in new tab',
      'link club legal pages',
      'enable pnpm before club pages build'
    ],
    breakingChanges: [],
    notes: 'guard dashboard translations; add cross-platform Hashpass support SDK; open club legal links in new tab; link club legal pages; enable pnpm before club pages build'
  },
  '1.8.286': {
    version: '1.8.286',
    buildNumber: 202607300616,
    releaseDate: '2026-07-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'type download translation guard',
      'discard stale native session refreshes',
      'localize download showcase'
    ],
    breakingChanges: [],
    notes: 'type download translation guard; discard stale native session refreshes; localize download showcase'
  },
  '1.8.285': {
    version: '1.8.285',
    buildNumber: 202607300512,
    releaseDate: '2026-07-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'refresh stale bootstrap cache after sign-in, guard in-flight Directus lookups'
    ],
    breakingChanges: [],
    notes: 'refresh stale bootstrap cache after sign-in, guard in-flight Directus lookups'
  },
  '1.8.284': {
    version: '1.8.284',
    buildNumber: 202607300222,
    releaseDate: '2026-07-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'wallet LUKAS balance uuid mismatch (same id-space bug, new file)',
      'stop sign-out bouncing back to dashboard, clear stale profile cache'
    ],
    breakingChanges: [],
    notes: 'wallet LUKAS balance uuid mismatch (same id-space bug, new file); stop sign-out bouncing back to dashboard, clear stale profile cache'
  },
  '1.8.283': {
    version: '1.8.283',
    buildNumber: 202607292156,
    releaseDate: '2026-07-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'eliminate agenda-status insert race and stale My Schedule counts'
    ],
    breakingChanges: [],
    notes: 'eliminate agenda-status insert race and stale My Schedule counts'
  },
  '1.8.282': {
    version: '1.8.282',
    buildNumber: 202607292001,
    releaseDate: '2026-07-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'prevent BSL stale-cache reload loops',
      'repair BSL pass access provisioning'
    ],
    breakingChanges: [],
    notes: 'prevent BSL stale-cache reload loops; repair BSL pass access provisioning'
  },
  '1.8.281': {
    version: '1.8.281',
    buildNumber: 202607291745,
    releaseDate: '2026-07-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'harden meeting request demo flow'
    ],
    bugfixes: [
      'harden event meeting and speaker flows',
      'complete meeting request lifecycle'
    ],
    breakingChanges: [],
    notes: 'harden meeting request demo flow; harden event meeting and speaker flows; complete meeting request lifecycle'
  },
  '1.8.280': {
    version: '1.8.280',
    buildNumber: 202607291504,
    releaseDate: '2026-07-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.8.280 release'
  },
  '1.8.279': {
    version: '1.8.279',
    buildNumber: 202607290843,
    releaseDate: '2026-07-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'rebuild Your Passes as a 3D stacked wallet with search/filter'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'rebuild Your Passes as a 3D stacked wallet with search/filter'
  },
  '1.8.278': {
    version: '1.8.278',
    buildNumber: 202607290403,
    releaseDate: '2026-07-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'logout appeared to need two taps -- useAuth() consumers had disconnected session state'
    ],
    breakingChanges: [],
    notes: 'logout appeared to need two taps -- useAuth() consumers had disconnected session state'
  },
  '1.8.277': {
    version: '1.8.277',
    buildNumber: 202607290308,
    releaseDate: '2026-07-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'BSL prod pipeline was silently building with dev config'
    ],
    breakingChanges: [],
    notes: 'BSL prod pipeline was silently building with dev config'
  },
  '1.8.276': {
    version: '1.8.276',
    buildNumber: 202607290141,
    releaseDate: '2026-07-29',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'extend the BSL hybrid deploy to prod'
    ],
    bugfixes: [
      'bound BSL/web EC2 worker builds with a process-group timeout'
    ],
    breakingChanges: [],
    notes: 'extend the BSL hybrid deploy to prod; bound BSL/web EC2 worker builds with a process-group timeout'
  },
  '1.8.275': {
    version: '1.8.275',
    buildNumber: 202607282341,
    releaseDate: '2026-07-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'hybrid BSL dev deploy -- source CloudFront, target S3 + compute',
      'migrate BSL to a proper target-account EC2-worker pipeline'
    ],
    bugfixes: [
      'skip cross-account CloudFront invalidation in BSL hybrid deploy',
      'scope Metro cache to the workspace on the BSL EC2 worker',
      'stop hashpass-web pipeline monitor from killing the BSL EC2 worker'
    ],
    breakingChanges: [],
    notes: 'hybrid BSL dev deploy -- source CloudFront, target S3 + compute; migrate BSL to a proper target-account EC2-worker pipeline; skip cross-account CloudFront invalidation in BSL hybrid deploy; scope Metro cache to the workspace on the BSL EC2 worker; stop hashpass-web pipeline monitor from killing the BSL EC2 worker'
  },
  '1.8.274': {
    version: '1.8.274',
    buildNumber: 202607280739,
    releaseDate: '2026-07-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add EAS Update (OTA) for mobile, default releases to OTA-only'
    ],
    bugfixes: [
      'fail production builds loudly when Supabase config is missing'
    ],
    breakingChanges: [],
    notes: 'add EAS Update (OTA) for mobile, default releases to OTA-only; fail production builds loudly when Supabase config is missing'
  },
  '1.8.273': {
    version: '1.8.273',
    buildNumber: 202607280426,
    releaseDate: '2026-07-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'satisfy isolated pre-push typecheck for dbUserId bridge changes',
      'bridge Better Auth sign-ins to real Supabase accounts, fix tutorial-progress UUID crash, strip AD_ID permission'
    ],
    breakingChanges: [],
    notes: 'satisfy isolated pre-push typecheck for dbUserId bridge changes; bridge Better Auth sign-ins to real Supabase accounts, fix tutorial-progress UUID crash, strip AD_ID permission'
  },
  '1.8.272': {
    version: '1.8.272',
    buildNumber: 202607280158,
    releaseDate: '2026-07-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'wire per-tenant GA4 analytics and native Firebase Analytics for Android'
    ],
    bugfixes: [
      'resolve agenda-status/notifications/meeting-requests 500s caused by an identity id-space mismatch'
    ],
    breakingChanges: [],
    notes: 'wire per-tenant GA4 analytics and native Firebase Analytics for Android; resolve agenda-status/notifications/meeting-requests 500s caused by an identity id-space mismatch'
  },
  '1.8.271': {
    version: '1.8.271',
    buildNumber: 202607272254,
    releaseDate: '2026-07-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'agenda "past" badges on future tour-stop events, empty speaker directory, raw id in agenda speaker text'
    ],
    breakingChanges: [],
    notes: 'agenda "past" badges on future tour-stop events, empty speaker directory, raw id in agenda speaker text'
  },
  '1.8.270': {
    version: '1.8.270',
    buildNumber: 202607272126,
    releaseDate: '2026-07-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'resolve BSL tenant Supabase misrouting causing subscribe/agenda/speaker failures',
      'fully resolve isolated typecheck gaps in calendar.tsx',
      'type explicit params in calendar.tsx flagged by pre-push typecheck',
      'countdown flash, networking stats hard-fail, speaker image priority',
      'hide scroll arrows until needed, fix Select Event scroll on web'
    ],
    breakingChanges: [],
    notes: 'resolve BSL tenant Supabase misrouting causing subscribe/agenda/speaker failures; fully resolve isolated typecheck gaps in calendar.tsx; type explicit params in calendar.tsx flagged by pre-push typecheck; countdown flash, networking stats hard-fail, speaker image priority; hide scroll arrows until needed, fix Select Event scroll on web'
  },
  '1.8.269': {
    version: '1.8.269',
    buildNumber: 202607271949,
    releaseDate: '2026-07-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'real chile2026 agenda/speakers, S3 speaker photos, main explorer redesign'
    ],
    bugfixes: [
      'remove baked-in text from bsl2025 archive hero background',
      'type explicit EventInfo params in tourStopEventIds filter/map',
      'BSL explorer quick-access event switching and multi-event pass display'
    ],
    breakingChanges: [],
    notes: 'real chile2026 agenda/speakers, S3 speaker photos, main explorer redesign; remove baked-in text from bsl2025 archive hero background; type explicit EventInfo params in tourStopEventIds filter/map; BSL explorer quick-access event switching and multi-event pass display'
  },
  '1.8.268': {
    version: '1.8.268',
    buildNumber: 202607271529,
    releaseDate: '2026-07-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'auto-chain Android release promotion through beta (open testing)'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'auto-chain Android release promotion through beta (open testing)'
  },
  '1.8.267': {
    version: '1.8.267',
    buildNumber: 202607270500,
    releaseDate: '2026-07-27',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'address Play Console large-screen, bitmap, and R8 recommendations',
      'extend Play Store promotion pipeline to open testing and production'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'address Play Console large-screen, bitmap, and R8 recommendations; extend Play Store promotion pipeline to open testing and production'
  },
  '1.8.266': {
    version: '1.8.266',
    buildNumber: 202607262253,
    releaseDate: '2026-07-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'force full node_modules reconciliation when deps change on the release runner',
      'force a single @react-navigation/drawer resolution across the workspace'
    ],
    breakingChanges: [],
    notes: 'force full node_modules reconciliation when deps change on the release runner; force a single @react-navigation/drawer resolution across the workspace'
  },
  '1.8.265': {
    version: '1.8.265',
    buildNumber: 202607261818,
    releaseDate: '2026-07-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'bypass broken drawer open/close dispatch on CI-built Android artifacts'
    ],
    breakingChanges: [],
    notes: 'bypass broken drawer open/close dispatch on CI-built Android artifacts'
  },
  '1.8.264': {
    version: '1.8.264',
    buildNumber: 202607260313,
    releaseDate: '2026-07-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'auto-clear stale Metro cache on the mobile release runner'
    ],
    breakingChanges: [],
    notes: 'auto-clear stale Metro cache on the mobile release runner'
  },
  '1.8.263': {
    version: '1.8.263',
    buildNumber: 202607260027,
    releaseDate: '2026-07-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add swipe-to-close on the native dashboard drawer'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'add swipe-to-close on the native dashboard drawer'
  },
  '1.8.262': {
    version: '1.8.262',
    buildNumber: 202607252031,
    releaseDate: '2026-07-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'clear OAuth refresh timer after test',
      'open dashboard drawer in release builds'
    ],
    breakingChanges: [],
    notes: 'clear OAuth refresh timer after test; open dashboard drawer in release builds'
  },
  '1.8.261': {
    version: '1.8.261',
    buildNumber: 202607251845,
    releaseDate: '2026-07-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'target native drawer navigation',
      'authenticate admin access from Directus cookies'
    ],
    breakingChanges: [],
    notes: 'target native drawer navigation; authenticate admin access from Directus cookies'
  },
  '1.8.260': {
    version: '1.8.260',
    buildNumber: 202607242209,
    releaseDate: '2026-07-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'resolve provider-aware admin access'
    ],
    breakingChanges: [],
    notes: 'resolve provider-aware admin access'
  },
  '1.8.259': {
    version: '1.8.259',
    buildNumber: 202607242049,
    releaseDate: '2026-07-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add Staff & Roles tab to the Admin Panel',
      'add /api/admin/roles for granting/revoking event_admin + moderator'
    ],
    bugfixes: [
      'restore native drawer hamburger action',
      'reconcile dev\'s user_roles schema to the V001/V003 baseline prod has'
    ],
    breakingChanges: [],
    notes: 'add Staff & Roles tab to the Admin Panel; add /api/admin/roles for granting/revoking event_admin + moderator; restore native drawer hamburger action; reconcile dev\'s user_roles schema to the V001/V003 baseline prod has'
  },
  '1.8.258': {
    version: '1.8.258',
    buildNumber: 202607241847,
    releaseDate: '2026-07-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize native drawer and Google logout'
    ],
    breakingChanges: [],
    notes: 'stabilize native drawer and Google logout'
  },
  '1.8.257': {
    version: '1.8.257',
    buildNumber: 202607241726,
    releaseDate: '2026-07-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'drop hand-release version bump, recompute pass limits on upgrade'
    ],
    breakingChanges: [],
    notes: 'drop hand-release version bump, recompute pass limits on upgrade'
  },
  '1.8.256': {
    version: '1.8.256',
    buildNumber: 202607240246,
    releaseDate: '2026-07-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'provision upcoming BSL general passes'
    ],
    bugfixes: [
      'recover empty generated release changelog entries',
      'allow newsletter subscriptions without row readback'
    ],
    breakingChanges: [],
    notes: 'provision upcoming BSL general passes; recover empty generated release changelog entries; allow newsletter subscriptions without row readback'
  },
  '1.8.255': {
    version: '1.8.255',
    buildNumber: 202607240128,
    releaseDate: '2026-07-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route Cap CAPTCHA to configured API'
    ],
    breakingChanges: [],
    notes: 'route Cap CAPTCHA to configured API'
  },
  '1.8.254': {
    version: '1.8.254',
    buildNumber: 202607220152,
    releaseDate: '2026-07-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'restore meeting_slots reads after V008, stop default migrate from touching unverified legacy migrations',
      'enable RLS on 33 public tables left exposed on the dev database'
    ],
    breakingChanges: [],
    notes: 'restore meeting_slots reads after V008, stop default migrate from touching unverified legacy migrations; enable RLS on 33 public tables left exposed on the dev database'
  },
  '1.8.253': {
    version: '1.8.253',
    buildNumber: 202607220151,
    releaseDate: '2026-07-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'restore meeting_slots reads after V008, stop default migrate from touching unverified legacy migrations',
      'enable RLS on 33 public tables left exposed on the dev database'
    ],
    breakingChanges: [],
    notes: 'restore meeting_slots reads after V008, stop default migrate from touching unverified legacy migrations; enable RLS on 33 public tables left exposed on the dev database'
  },
  '1.8.252': {
    version: '1.8.252',
    buildNumber: 202607212336,
    releaseDate: '2026-07-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'enable RLS on 33 public tables left exposed on the dev database'
    ],
    breakingChanges: [],
    notes: 'enable RLS on 33 public tables left exposed on the dev database'
  },
  '1.8.251': {
    version: '1.8.251',
    buildNumber: 202607212312,
    releaseDate: '2026-07-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop web magic-link callbacks from triggering a Directus CORS probe',
      'default the web PWA install prompt to bottom-right, not top-left on desktop'
    ],
    breakingChanges: [],
    notes: 'stop web magic-link callbacks from triggering a Directus CORS probe; default the web PWA install prompt to bottom-right, not top-left on desktop'
  },
  '1.8.250': {
    version: '1.8.250',
    buildNumber: 202607212310,
    releaseDate: '2026-07-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop web magic-link callbacks from triggering a Directus CORS probe',
      'default the web PWA install prompt to bottom-right, not top-left on desktop'
    ],
    breakingChanges: [],
    notes: 'stop web magic-link callbacks from triggering a Directus CORS probe; default the web PWA install prompt to bottom-right, not top-left on desktop'
  },
  '1.8.249': {
    version: '1.8.249',
    buildNumber: 202607212236,
    releaseDate: '2026-07-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'default the web PWA install prompt to bottom-right, not top-left on desktop'
    ],
    breakingChanges: [],
    notes: 'default the web PWA install prompt to bottom-right, not top-left on desktop'
  },
  '1.8.248': {
    version: '1.8.248',
    buildNumber: 202607212121,
    releaseDate: '2026-07-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'speed up native drawer, auto-collapse on tab change, harden logout session clear'
    ],
    breakingChanges: [],
    notes: 'speed up native drawer, auto-collapse on tab change, harden logout session clear'
  },
  '1.8.247': {
    version: '1.8.247',
    buildNumber: 202607211505,
    releaseDate: '2026-07-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'clear Supabase session on signout, stabilize drawer width, revert logout target to auth screen'
    ],
    breakingChanges: [],
    notes: 'clear Supabase session on signout, stabilize drawer width, revert logout target to auth screen'
  },
  '1.8.246': {
    version: '1.8.246',
    buildNumber: 202607202217,
    releaseDate: '2026-07-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'clear native session on logout, redirect to landing, drop native sidebar animations'
    ],
    breakingChanges: [],
    notes: 'clear native session on logout, redirect to landing, drop native sidebar animations'
  },
  '1.8.245': {
    version: '1.8.245',
    buildNumber: 202607200030,
    releaseDate: '2026-07-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'make logout optimistic and defer sidebar gradient animations'
    ],
    breakingChanges: [],
    notes: 'make logout optimistic and defer sidebar gradient animations'
  },
  '1.8.244': {
    version: '1.8.244',
    buildNumber: 202607192247,
    releaseDate: '2026-07-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'restore the dashboard drawer\'s tap-outside-to-close affordance, add swipe-close, cut idle CPU',
      'bound signOut()\'s provider calls so a hung network call can\'t stall logout forever'
    ],
    breakingChanges: [],
    notes: 'restore the dashboard drawer\'s tap-outside-to-close affordance, add swipe-close, cut idle CPU; bound signOut()\'s provider calls so a hung network call can\'t stall logout forever'
  },
  '1.8.243': {
    version: '1.8.243',
    buildNumber: 202607192205,
    releaseDate: '2026-07-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'bound signOut()\'s provider calls so a hung network call can\'t stall logout forever'
    ],
    breakingChanges: [],
    notes: 'bound signOut()\'s provider calls so a hung network call can\'t stall logout forever'
  },
  '1.8.242': {
    version: '1.8.242',
    buildNumber: 202607192043,
    releaseDate: '2026-07-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'parse version arrays with commas',
      'release native Android drawer and OTP fixes'
    ],
    breakingChanges: [],
    notes: 'parse version arrays with commas; release native Android drawer and OTP fixes'
  },
  '1.8.241': {
    version: '1.8.241',
    buildNumber: 202607191814,
    releaseDate: '2026-07-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'one digit per OTP cell, add clipboard Paste, haptics on main buttons'
    ],
    breakingChanges: [],
    notes: 'one digit per OTP cell, add clipboard Paste, haptics on main buttons'
  },
  '1.8.240': {
    version: '1.8.240',
    buildNumber: 202607190455,
    releaseDate: '2026-07-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'close post-v1.8.239 dashboard sidebar regressions and admin role check'
    ],
    breakingChanges: [],
    notes: 'close post-v1.8.239 dashboard sidebar regressions and admin role check'
  },
  '1.8.239': {
    version: '1.8.239',
    buildNumber: 202607190237,
    releaseDate: '2026-07-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize Play Android native login'
    ],
    breakingChanges: [],
    notes: 'stabilize Play Android native login'
  },
  '1.8.238': {
    version: '1.8.238',
    buildNumber: 202607182315,
    releaseDate: '2026-07-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'crash guard was dead code since v1.8.233 — RN core overwrote it every launch'
    ],
    breakingChanges: [],
    notes: 'crash guard was dead code since v1.8.233 — RN core overwrote it every launch'
  },
  '1.8.237': {
    version: '1.8.237',
    buildNumber: 202607182151,
    releaseDate: '2026-07-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize native auth session restore'
    ],
    breakingChanges: [],
    notes: 'stabilize native auth session restore'
  },
  '1.8.236': {
    version: '1.8.236',
    buildNumber: 202607181837,
    releaseDate: '2026-07-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'guard against null pass_type/status on dashboard pass card'
    ],
    breakingChanges: [],
    notes: 'guard against null pass_type/status on dashboard pass card'
  },
  '1.8.235': {
    version: '1.8.235',
    buildNumber: 202607172105,
    releaseDate: '2026-07-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'native auth flow crash and post-login dashboard routing'
    ],
    breakingChanges: [],
    notes: 'native auth flow crash and post-login dashboard routing'
  },
  '1.8.234': {
    version: '1.8.234',
    buildNumber: 202607171618,
    releaseDate: '2026-07-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'harden native auth sign out'
    ],
    breakingChanges: [],
    notes: 'harden native auth sign out'
  },
  '1.8.233': {
    version: '1.8.233',
    buildNumber: 202607170026,
    releaseDate: '2026-07-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize native auth dashboard routing'
    ],
    breakingChanges: [],
    notes: 'stabilize native auth dashboard routing'
  },
  '1.8.232': {
    version: '1.8.232',
    buildNumber: 202607161256,
    releaseDate: '2026-07-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize native login event registry',
      'stabilize native login and light logo'
    ],
    breakingChanges: [],
    notes: 'stabilize native login event registry; stabilize native login and light logo'
  },
  '1.8.231': {
    version: '1.8.231',
    buildNumber: 202607161019,
    releaseDate: '2026-07-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize Android auth handoff'
    ],
    breakingChanges: [],
    notes: 'stabilize Android auth handoff'
  },
  '1.8.230': {
    version: '1.8.230',
    buildNumber: 202607160741,
    releaseDate: '2026-07-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize Android dashboard header'
    ],
    breakingChanges: [],
    notes: 'stabilize Android dashboard header'
  },
  '1.8.229': {
    version: '1.8.229',
    buildNumber: 202607160553,
    releaseDate: '2026-07-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize native auth and Android layout events'
    ],
    breakingChanges: [],
    notes: 'stabilize native auth and Android layout events'
  },
  '1.8.228': {
    version: '1.8.228',
    buildNumber: 202607160244,
    releaseDate: '2026-07-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize auth startup on Android'
    ],
    breakingChanges: [],
    notes: 'stabilize auth startup on Android'
  },
  '1.8.227': {
    version: '1.8.227',
    buildNumber: 202607152141,
    releaseDate: '2026-07-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'guard Android layout events'
    ],
    breakingChanges: [],
    notes: 'guard Android layout events'
  },
  '1.8.226': {
    version: '1.8.226',
    buildNumber: 202607152019,
    releaseDate: '2026-07-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stabilize Android dashboard entry'
    ],
    breakingChanges: [],
    notes: 'stabilize Android dashboard entry'
  },
  '1.8.225': {
    version: '1.8.225',
    buildNumber: 202607151845,
    releaseDate: '2026-07-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'route dashboard brand to landing',
      'close landing logout session',
      'document local Android OTP release validation'
    ],
    breakingChanges: [],
    notes: 'route dashboard brand to landing; close landing logout session; document local Android OTP release validation'
  },
  '1.8.224': {
    version: '1.8.224',
    buildNumber: 202607150402,
    releaseDate: '2026-07-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      're-enable New Architecture to end total launch outage from v1.8.222/223'
    ],
    breakingChanges: [],
    notes: 're-enable New Architecture to end total launch outage from v1.8.222/223'
  },
  '1.8.223': {
    version: '1.8.223',
    buildNumber: 202607150215,
    releaseDate: '2026-07-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop URL/URLSearchParams global lock from breaking app boot on old bridge'
    ],
    breakingChanges: [],
    notes: 'stop URL/URLSearchParams global lock from breaking app boot on old bridge'
  },
  '1.8.222': {
    version: '1.8.222',
    buildNumber: 202607150001,
    releaseDate: '2026-07-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'disable New Architecture to stop Fabric event-type crash on Android'
    ],
    breakingChanges: [],
    notes: 'disable New Architecture to stop Fabric event-type crash on Android'
  },
  '1.8.221': {
    version: '1.8.221',
    buildNumber: 202607141621,
    releaseDate: '2026-07-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'dashboard gesture crash after login, add sign-out on landing'
    ],
    breakingChanges: [],
    notes: 'dashboard gesture crash after login, add sign-out on landing'
  },
  '1.8.220': {
    version: '1.8.220',
    buildNumber: 202607140550,
    releaseDate: '2026-07-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'dashboard/drawer header logo invisible, window.addEventListener crash'
    ],
    breakingChanges: [],
    notes: 'dashboard/drawer header logo invisible, window.addEventListener crash'
  },
  '1.8.219': {
    version: '1.8.219',
    buildNumber: 202607140219,
    releaseDate: '2026-07-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'resolve the actual sidebar-not-opening bug, not just the crash',
      'pin react-native and react-native-svg to Expo SDK\'s exact expected versions'
    ],
    breakingChanges: [],
    notes: 'resolve the actual sidebar-not-opening bug, not just the crash; pin react-native and react-native-svg to Expo SDK\'s exact expected versions'
  },
  '1.8.218': {
    version: '1.8.218',
    buildNumber: 202607132308,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'merge-triggered tag/sync workflow, version bump moves into promotion PR'
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'merge-triggered tag/sync workflow, version bump moves into promotion PR'
  },
  '1.8.217': {
    version: '1.8.217',
    buildNumber: 202607132210,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'memoize Drawer\'s drawerContent to stop remounting on every render'
    ],
    breakingChanges: [],
    notes: 'memoize Drawer\'s drawerContent to stop remounting on every render'
  },
  '1.8.216': {
    version: '1.8.216',
    buildNumber: 202607132047,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'scope drawer nav ref to DashboardLayout instance to prevent stale-navigator crash'
    ],
    breakingChanges: [],
    notes: 'scope drawer nav ref to DashboardLayout instance to prevent stale-navigator crash'
  },
  '1.8.215': {
    version: '1.8.215',
    buildNumber: 202607131912,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'resolve drawer nav ref live, prefer supabase session over stale directus cache'
    ],
    breakingChanges: [],
    notes: 'resolve drawer nav ref live, prefer supabase session over stale directus cache'
  },
  '1.8.214': {
    version: '1.8.214',
    buildNumber: 202607131722,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'scope the header-attachment workaround to Android only, restore web/iOS'
    ],
    breakingChanges: [],
    notes: 'scope the header-attachment workaround to Android only, restore web/iOS'
  },
  '1.8.213': {
    version: '1.8.213',
    buildNumber: 202607130550,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stop routing the dashboard header through react-native-screens\' native header slot'
    ],
    breakingChanges: [],
    notes: 'stop routing the dashboard header through react-native-screens\' native header slot'
  },
  '1.8.212': {
    version: '1.8.212',
    buildNumber: 202607130349,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'set hasNavigatedRef synchronously in the early-auth-redirect branch',
      'redirect before mounting the auth screen when already logged in'
    ],
    breakingChanges: [],
    notes: 'set hasNavigatedRef synchronously in the early-auth-redirect branch; redirect before mounting the auth screen when already logged in'
  },
  '1.8.211': {
    version: '1.8.211',
    buildNumber: 202607130213,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'prevent double router.replace() race on every login method'
    ],
    breakingChanges: [],
    notes: 'prevent double router.replace() race on every login method'
  },
  '1.8.210': {
    version: '1.8.210',
    buildNumber: 202607130041,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'sync app.json/version.ts/versions.json to 1.8.209',
      'defer post-native-auth toast/navigation until interactions settle',
      'create ~/.gradle before writing the pnpm-lock-hash cache file'
    ],
    breakingChanges: [],
    notes: 'sync app.json/version.ts/versions.json to 1.8.209; defer post-native-auth toast/navigation until interactions settle; create ~/.gradle before writing the pnpm-lock-hash cache file'
  },
  '1.8.209': {
    version: '1.8.209',
    buildNumber: 202607130001,
    releaseDate: '2026-07-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Re-release to unstick a stuck Google Play Console review; no functional changes'
  },
  '1.8.208': {
    version: '1.8.208',
    buildNumber: 202607122110,
    releaseDate: '2026-07-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'stub both value and type for plain named imports in typecheck-changed',
      'eliminate react-native-copilot crash on Android login'
    ],
    breakingChanges: [],
    notes: 'stub both value and type for plain named imports in typecheck-changed; eliminate react-native-copilot crash on Android login'
  },
  '1.8.207': {
    version: '1.8.207',
    buildNumber: 202607121001,
    releaseDate: '2026-07-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'auto-trigger mobile Android release on every main release tag'
    ],
    bugfixes: [
      'stop infinite reload loop from the version checker'
    ],
    breakingChanges: [],
    notes: 'auto-trigger mobile Android release on every main release tag; stop infinite reload loop from the version checker'
  },
  '1.8.206': {
    version: '1.8.206',
    buildNumber: 202607120935,
    releaseDate: '2026-07-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add web smoke test to catch runtime-only production regressions'
    ],
    bugfixes: [
      'match escaped quotes when replacing CURRENT_VERSION.notes',
      'use path.normalize + leading-.. strip, CodeQL\'s recognized sanitizer',
      'sanitize request path before path.join, not after',
      'sanitize file paths in web-smoke-test.mjs\'s local server',
      'bump react-native-svg 15.11.2 -> 15.12.1, fixes web startup crash'
    ],
    breakingChanges: [],
    notes: 'add web smoke test to catch runtime-only production regressions; match escaped quotes when replacing CURRENT_VERSION.notes; use path.normalize + leading-.. strip, CodeQL\'s recognized sanitizer'
  },
  '1.8.205': {
    version: '1.8.205',
    buildNumber: 202607120834,
    releaseDate: '2026-07-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'add Sentry error reporting to the API Lambda',
      'wire Sentry DSN into the web build pipeline'
    ],
    bugfixes: [
      'pin react-native-svg to Expo SDK 53\'s certified 15.11.2',
      'move notifications off direct client-side Supabase calls'
    ],
    breakingChanges: [],
    notes: 'add Sentry error reporting to the API Lambda; wire Sentry DSN into the web build pipeline; pin react-native-svg to Expo SDK 53\'s certified 15.11.2'
  },
  '1.8.204': {
    version: '1.8.204',
    buildNumber: 202607120459,
    releaseDate: '2026-07-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'escape CURRENT_VERSION.notes interpolation',
      'stop runaway agenda-fetch 404 loop on the home page',
      'annotate fetchIPLocation callback param explicitly',
      'clarify cookie banner\'s decline option as reject non-essential',
      'derive release notes correctly when package.json is pre-bumped'
    ],
    breakingChanges: [],
    notes: 'escape CURRENT_VERSION.notes interpolation; stop runaway agenda-fetch 404 loop on the home page; annotate fetchIPLocation callback param explicitly'
  },
  '1.8.203': {
    version: '1.8.203',
    buildNumber: 202607120404,
    releaseDate: '2026-07-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      // No bugfixes
    ],
    breakingChanges: [],
    notes: 'Version 1.8.203 release'
  },
  '1.8.202': {
    version: '1.8.202',
    buildNumber: 202607120203,
    releaseDate: '2026-07-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.202 release'
  },
  '1.8.201': {
    version: '1.8.201',
    buildNumber: 202607120122,
    releaseDate: '2026-07-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.201 release'
  },
  '1.8.200': {
    version: '1.8.200',
    buildNumber: 202607112342,
    releaseDate: '2026-07-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.200 release'
  },
  '1.8.199': {
    version: '1.8.199',
    buildNumber: 202607112115,
    releaseDate: '2026-07-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.199 release'
  },
  '1.8.198': {
    version: '1.8.198',
    buildNumber: 202607111905,
    releaseDate: '2026-07-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.198 release'
  },
  '1.8.197': {
    version: '1.8.197',
    buildNumber: 202607111638,
    releaseDate: '2026-07-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.197 release'
  },
  '1.8.196': {
    version: '1.8.196',
    buildNumber: 202607110314,
    releaseDate: '2026-07-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.196 release'
  },
  '1.8.195': {
    version: '1.8.195',
    buildNumber: 202607101431,
    releaseDate: '2026-07-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.195 release'
  },
  '1.8.194': {
    version: '1.8.194',
    buildNumber: 202607100741,
    releaseDate: '2026-07-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.194 release'
  },
  '1.8.193': {
    version: '1.8.193',
    buildNumber: 202607100616,
    releaseDate: '2026-07-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.193 release'
  },
  '1.8.192': {
    version: '1.8.192',
    buildNumber: 202607100504,
    releaseDate: '2026-07-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.192 release'
  },
  '1.8.191': {
    version: '1.8.191',
    buildNumber: 202607100341,
    releaseDate: '2026-07-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.191 release'
  },
  '1.8.190': {
    version: '1.8.190',
    buildNumber: 202607100115,
    releaseDate: '2026-07-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.190 release'
  },
  '1.8.189': {
    version: '1.8.189',
    buildNumber: 202607092253,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.189 release'
  },
  '1.8.188': {
    version: '1.8.188',
    buildNumber: 202607092106,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.188 release'
  },
  '1.8.187': {
    version: '1.8.187',
    buildNumber: 202607091901,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.187 release'
  },
  '1.8.186': {
    version: '1.8.186',
    buildNumber: 202607091543,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.186 release'
  },
  '1.8.185': {
    version: '1.8.185',
    buildNumber: 202607091338,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.185 release'
  },
  '1.8.184': {
    version: '1.8.184',
    buildNumber: 202607090651,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.184 release'
  },
  '1.8.183': {
    version: '1.8.183',
    buildNumber: 202607090546,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.183 release'
  },
  '1.8.182': {
    version: '1.8.182',
    buildNumber: 202607090442,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.182 release'
  },
  '1.8.181': {
    version: '1.8.181',
    buildNumber: 202607090243,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.181 release'
  },
  '1.8.180': {
    version: '1.8.180',
    buildNumber: 202607090020,
    releaseDate: '2026-07-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.180 release'
  },
  '1.8.179': {
    version: '1.8.179',
    buildNumber: 202607082201,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.179 release'
  },
  '1.8.178': {
    version: '1.8.178',
    buildNumber: 202607082048,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.178 release'
  },
  '1.8.177': {
    version: '1.8.177',
    buildNumber: 202607081803,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.177 release'
  },
  '1.8.176': {
    version: '1.8.176',
    buildNumber: 202607081607,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.176 release'
  },
  '1.8.175': {
    version: '1.8.175',
    buildNumber: 202607080629,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.175 release'
  },
  '1.8.174': {
    version: '1.8.174',
    buildNumber: 202607080516,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.174 release'
  },
  '1.8.173': {
    version: '1.8.173',
    buildNumber: 202607080409,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.173 release'
  },
  '1.8.172': {
    version: '1.8.172',
    buildNumber: 202607080343,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.172 release'
  },
  '1.8.171': {
    version: '1.8.171',
    buildNumber: 202607080302,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.171 release'
  },
  '1.8.170': {
    version: '1.8.170',
    buildNumber: 202607080151,
    releaseDate: '2026-07-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Promote develop release prep into main, including auth/OAuth fixes, mobile stability updates, dashboard polish, release tooling improvements, and coverage/test updates.'
  },
  '1.8.169': {
    version: '1.8.169',
    buildNumber: 202607072215,
    releaseDate: '2026-07-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.169 release'
  },
  '1.8.168': {
    version: '1.8.168',
    buildNumber: 202607071936,
    releaseDate: '2026-07-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.168 release'
  },
  '1.8.167': {
    version: '1.8.167',
    buildNumber: 202607071839,
    releaseDate: '2026-07-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HashPass logo sits directly on the card',
      'Selected the correct HashPass logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.167 release'
  },
  '1.8.166': {
    version: '1.8.166',
    buildNumber: 202607071655,
    releaseDate: '2026-07-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.166 release'
  },
  '1.8.165': {
    version: '1.8.165',
    buildNumber: 202607071523,
    releaseDate: '2026-07-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.165 release'
  },
  '1.8.164': {
    version: '1.8.164',
    buildNumber: 202607070403,
    releaseDate: '2026-07-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.164 release'
  },
  '1.8.163': {
    version: '1.8.163',
    buildNumber: 202607070027,
    releaseDate: '2026-07-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.163 release'
  },
  '1.8.162': {
    version: '1.8.162',
    buildNumber: 202607062209,
    releaseDate: '2026-07-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.162 release'
  },
  '1.8.161': {
    version: '1.8.161',
    buildNumber: 202607061923,
    releaseDate: '2026-07-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.161 release'
  },
  '1.8.160': {
    version: '1.8.160',
    buildNumber: 202607061817,
    releaseDate: '2026-07-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.160 release'
  },
  '1.8.159': {
    version: '1.8.159',
    buildNumber: 202607061814,
    releaseDate: '2026-07-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.159 release'
  },
  '1.8.158': {
    version: '1.8.158',
    buildNumber: 202607061758,
    releaseDate: '2026-07-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.158 release'
  },
  '1.8.157': {
    version: '1.8.157',
    buildNumber: 202607060606,
    releaseDate: '2026-07-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.157 release'
  },
  '1.8.156': {
    version: '1.8.156',
    buildNumber: 202607060208,
    releaseDate: '2026-07-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.156 release'
  },
  '1.8.155': {
    version: '1.8.155',
    buildNumber: 202607060149,
    releaseDate: '2026-07-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.155 release'
  },
  '1.8.154': {
    version: '1.8.154',
    buildNumber: 202607052150,
    releaseDate: '2026-07-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.154 release'
  },
  '1.8.153': {
    version: '1.8.153',
    buildNumber: 202607052117,
    releaseDate: '2026-07-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.153 release'
  },
  '1.8.152': {
    version: '1.8.152',
    buildNumber: 202607052002,
    releaseDate: '2026-07-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.152 release'
  },
  '1.8.151': {
    version: '1.8.151',
    buildNumber: 202607051949,
    releaseDate: '2026-07-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.151 release'
  },
  '1.8.150': {
    version: '1.8.150',
    buildNumber: 202607042045,
    releaseDate: '2026-07-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.150 release'
  },
  '1.8.149': {
    version: '1.8.149',
    buildNumber: 202607041824,
    releaseDate: '2026-07-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.149 release'
  },
  '1.8.148': {
    version: '1.8.148',
    buildNumber: 202607031937,
    releaseDate: '2026-07-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.148 release'
  },
  '1.8.147': {
    version: '1.8.147',
    buildNumber: 202607031457,
    releaseDate: '2026-07-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.147 release'
  },
  '1.8.146': {
    version: '1.8.146',
    buildNumber: 202607030400,
    releaseDate: '2026-07-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.146 release'
  },
  '1.8.145': {
    version: '1.8.145',
    buildNumber: 202607030100,
    releaseDate: '2026-07-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.145 release'
  },
  '1.8.144': {
    version: '1.8.144',
    buildNumber: 202607020124,
    releaseDate: '2026-07-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.144 release'
  },
  '1.8.143': {
    version: '1.8.143',
    buildNumber: 202607011659,
    releaseDate: '2026-07-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.143 release'
  },
  '1.8.142': {
    version: '1.8.142',
    buildNumber: 202606280505,
    releaseDate: '2026-06-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.142 release'
  },
  '1.8.141': {
    version: '1.8.141',
    buildNumber: 202606280349,
    releaseDate: '2026-06-28',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.141 release'
  },
  '1.8.140': {
    version: '1.8.140',
    buildNumber: 202606251957,
    releaseDate: '2026-06-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.140 release'
  },
  '1.8.139': {
    version: '1.8.139',
    buildNumber: 202606251835,
    releaseDate: '2026-06-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.139 release'
  },
  '1.8.138': {
    version: '1.8.138',
    buildNumber: 202606251821,
    releaseDate: '2026-06-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.138 release'
  },
  '1.8.137': {
    version: '1.8.137',
    buildNumber: 202606251547,
    releaseDate: '2026-06-25',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.137 release'
  },
  '1.8.136': {
    version: '1.8.136',
    buildNumber: 202606242131,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.136 release'
  },
  '1.8.135': {
    version: '1.8.135',
    buildNumber: 202606241953,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.135 release'
  },
  '1.8.134': {
    version: '1.8.134',
    buildNumber: 202606241928,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.134 release'
  },
  '1.8.133': {
    version: '1.8.133',
    buildNumber: 202606241909,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.133 release'
  },
  '1.8.132': {
    version: '1.8.132',
    buildNumber: 202606241535,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.132 release'
  },
  '1.8.131': {
    version: '1.8.131',
    buildNumber: 202606241522,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.131 release'
  },
  '1.8.130': {
    version: '1.8.130',
    buildNumber: 202606240650,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.130 release'
  },
  '1.8.129': {
    version: '1.8.129',
    buildNumber: 202606240632,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.129 release'
  },
  '1.8.128': {
    version: '1.8.128',
    buildNumber: 202606240625,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.128 release'
  },
  '1.8.127': {
    version: '1.8.127',
    buildNumber: 202606240613,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.127 release'
  },
  '1.8.126': {
    version: '1.8.126',
    buildNumber: 202606240549,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.126 release'
  },
  '1.8.125': {
    version: '1.8.125',
    buildNumber: 202606240541,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.125 release'
  },
  '1.8.124': {
    version: '1.8.124',
    buildNumber: 202606240511,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.124 release'
  },
  '1.8.123': {
    version: '1.8.123',
    buildNumber: 202606240431,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.123 release'
  },
  '1.8.122': {
    version: '1.8.122',
    buildNumber: 202606240355,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.122 release'
  },
  '1.8.121': {
    version: '1.8.121',
    buildNumber: 202606240312,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.121 release'
  },
  '1.8.120': {
    version: '1.8.120',
    buildNumber: 202606240222,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.120 release'
  },
  '1.8.119': {
    version: '1.8.119',
    buildNumber: 202606240157,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.119 release'
  },
  '1.8.118': {
    version: '1.8.118',
    buildNumber: 202606240147,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.118 release'
  },
  '1.8.117': {
    version: '1.8.117',
    buildNumber: 202606240127,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.117 release'
  },
  '1.8.116': {
    version: '1.8.116',
    buildNumber: 202606240056,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.116 release'
  },
  '1.8.115': {
    version: '1.8.115',
    buildNumber: 202606240019,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.115 release'
  },
  '1.8.114': {
    version: '1.8.114',
    buildNumber: 202606240011,
    releaseDate: '2026-06-24',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.114 release'
  },
  '1.8.113': {
    version: '1.8.113',
    buildNumber: 202606232352,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.113 release'
  },
  '1.8.112': {
    version: '1.8.112',
    buildNumber: 202606232327,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.112 release'
  },
  '1.8.111': {
    version: '1.8.111',
    buildNumber: 202606232320,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.111 release'
  },
  '1.8.110': {
    version: '1.8.110',
    buildNumber: 202606232316,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.110 release'
  },
  '1.8.109': {
    version: '1.8.109',
    buildNumber: 202606232302,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.109 release'
  },
  '1.8.108': {
    version: '1.8.108',
    buildNumber: 202606232249,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.108 release'
  },
  '1.8.107': {
    version: '1.8.107',
    buildNumber: 202606232244,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.107 release'
  },
  '1.8.106': {
    version: '1.8.106',
    buildNumber: 202606232136,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.106 release'
  },
  '1.8.105': {
    version: '1.8.105',
    buildNumber: 202606232130,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.105 release'
  },
  '1.8.104': {
    version: '1.8.104',
    buildNumber: 202606232125,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.104 release'
  },
  '1.8.103': {
    version: '1.8.103',
    buildNumber: 202606232116,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.103 release'
  },
  '1.8.102': {
    version: '1.8.102',
    buildNumber: 202606232059,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.102 release'
  },
  '1.8.101': {
    version: '1.8.101',
    buildNumber: 202606232027,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.101 release'
  },
  '1.8.100': {
    version: '1.8.100',
    buildNumber: 202606231943,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.100 release'
  },
  '1.8.99': {
    version: '1.8.99',
    buildNumber: 202606231942,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.99 release'
  },
  '1.8.98': {
    version: '1.8.98',
    buildNumber: 202606231919,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.98 release'
  },
  '1.8.97': {
    version: '1.8.97',
    buildNumber: 202606231912,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.97 release'
  },
  '1.8.96': {
    version: '1.8.96',
    buildNumber: 202606231853,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.96 release'
  },
  '1.8.95': {
    version: '1.8.95',
    buildNumber: 202606231822,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.95 release'
  },
  '1.8.94': {
    version: '1.8.94',
    buildNumber: 202606231812,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.94 release'
  },
  '1.8.93': {
    version: '1.8.93',
    buildNumber: 202606231735,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.93 release'
  },
  '1.8.92': {
    version: '1.8.92',
    buildNumber: 202606230937,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.92 release'
  },
  '1.8.91': {
    version: '1.8.91',
    buildNumber: 202606230522,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.91 release'
  },
  '1.8.90': {
    version: '1.8.90',
    buildNumber: 202606230512,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.90 release'
  },
  '1.8.89': {
    version: '1.8.89',
    buildNumber: 202606230454,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.89 release'
  },
  '1.8.88': {
    version: '1.8.88',
    buildNumber: 202606230428,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.88 release'
  },
  '1.8.87': {
    version: '1.8.87',
    buildNumber: 202606230345,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.87 release'
  },
  '1.8.86': {
    version: '1.8.86',
    buildNumber: 202606230303,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.86 release'
  },
  '1.8.85': {
    version: '1.8.85',
    buildNumber: 202606230244,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.85 release'
  },
  '1.8.84': {
    version: '1.8.84',
    buildNumber: 202606230226,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.84 release'
  },
  '1.8.83': {
    version: '1.8.83',
    buildNumber: 202606230049,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.83 release'
  },
  '1.8.82': {
    version: '1.8.82',
    buildNumber: 202606230023,
    releaseDate: '2026-06-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.82 release'
  },
  '1.8.81': {
    version: '1.8.81',
    buildNumber: 202606222357,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.81 release'
  },
  '1.8.80': {
    version: '1.8.80',
    buildNumber: 202606222314,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.80 release'
  },
  '1.8.79': {
    version: '1.8.79',
    buildNumber: 202606222221,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.79 release'
  },
  '1.8.78': {
    version: '1.8.78',
    buildNumber: 202606222130,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.78 release'
  },
  '1.8.77': {
    version: '1.8.77',
    buildNumber: 202606221944,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.77 release'
  },
  '1.8.76': {
    version: '1.8.76',
    buildNumber: 202606221742,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.76 release'
  },
  '1.8.75': {
    version: '1.8.75',
    buildNumber: 202606221721,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.75 release'
  },
  '1.8.74': {
    version: '1.8.74',
    buildNumber: 202606221630,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.74 release'
  },
  '1.8.73': {
    version: '1.8.73',
    buildNumber: 202606220547,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.73 release'
  },
  '1.8.72': {
    version: '1.8.72',
    buildNumber: 202606220523,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.72 release'
  },
  '1.8.71': {
    version: '1.8.71',
    buildNumber: 202606220502,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.71 release'
  },
  '1.8.70': {
    version: '1.8.70',
    buildNumber: 202606220406,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.70 release'
  },
  '1.8.69': {
    version: '1.8.69',
    buildNumber: 202606220242,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.69 release'
  },
  '1.8.68': {
    version: '1.8.68',
    buildNumber: 202606220151,
    releaseDate: '2026-06-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.68 release'
  },
  '1.8.67': {
    version: '1.8.67',
    buildNumber: 202606212224,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.67 release'
  },
  '1.8.66': {
    version: '1.8.66',
    buildNumber: 202606212126,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.66 release'
  },
  '1.8.65': {
    version: '1.8.65',
    buildNumber: 202606212053,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.65 release'
  },
  '1.8.64': {
    version: '1.8.64',
    buildNumber: 202606212010,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.64 release'
  },
  '1.8.63': {
    version: '1.8.63',
    buildNumber: 202606211822,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.63 release'
  },
  '1.8.62': {
    version: '1.8.62',
    buildNumber: 202606211746,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.62 release'
  },
  '1.8.61': {
    version: '1.8.61',
    buildNumber: 202606211741,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.61 release'
  },
  '1.8.60': {
    version: '1.8.60',
    buildNumber: 202606211738,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.60 release'
  },
  '1.8.59': {
    version: '1.8.59',
    buildNumber: 202606211634,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.59 release'
  },
  '1.8.58': {
    version: '1.8.58',
    buildNumber: 202606210239,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.58 release'
  },
  '1.8.57': {
    version: '1.8.57',
    buildNumber: 202606210232,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.57 release'
  },
  '1.8.56': {
    version: '1.8.56',
    buildNumber: 202606210132,
    releaseDate: '2026-06-21',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.56 release'
  },
  '1.8.55': {
    version: '1.8.55',
    buildNumber: 202606202327,
    releaseDate: '2026-06-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.55 release'
  },
  '1.8.54': {
    version: '1.8.54',
    buildNumber: 202606202319,
    releaseDate: '2026-06-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.54 release'
  },
  '1.8.53': {
    version: '1.8.53',
    buildNumber: 202606202302,
    releaseDate: '2026-06-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.53 release'
  },
  '1.8.52': {
    version: '1.8.52',
    buildNumber: 202606202048,
    releaseDate: '2026-06-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.52 release'
  },
  '1.8.51': {
    version: '1.8.51',
    buildNumber: 202606201913,
    releaseDate: '2026-06-20',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.51 release'
  },
  '1.8.50': {
    version: '1.8.50',
    buildNumber: 202606192039,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.50 release'
  },
  '1.8.49': {
    version: '1.8.49',
    buildNumber: 202606192029,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.49 release'
  },
  '1.8.48': {
    version: '1.8.48',
    buildNumber: 202606191917,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.48 release'
  },
  '1.8.47': {
    version: '1.8.47',
    buildNumber: 202606191854,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.47 release'
  },
  '1.8.46': {
    version: '1.8.46',
    buildNumber: 202606191742,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.46 release'
  },
  '1.8.45': {
    version: '1.8.45',
    buildNumber: 202606191649,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.45 release'
  },
  '1.8.44': {
    version: '1.8.44',
    buildNumber: 202606191634,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.44 release'
  },
  '1.8.43': {
    version: '1.8.43',
    buildNumber: 202606191619,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.43 release'
  },
  '1.8.42': {
    version: '1.8.42',
    buildNumber: 202606191543,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.42 release'
  },
  '1.8.41': {
    version: '1.8.41',
    buildNumber: 202606191447,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.41 release'
  },
  '1.8.40': {
    version: '1.8.40',
    buildNumber: 202606190052,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.40 release'
  },
  '1.8.39': {
    version: '1.8.39',
    buildNumber: 202606190047,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.39 release'
  },
  '1.8.38': {
    version: '1.8.38',
    buildNumber: 202606190041,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.38 release'
  },
  '1.8.37': {
    version: '1.8.37',
    buildNumber: 202606190008,
    releaseDate: '2026-06-19',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Removed the black native light-mode auth panel so the HASHPASS logo sits directly on the card',
      'Selected the correct HASHPASS logo asset for light and dark auth surfaces on web and native',
      'Added a local React Native web augment so the auth screen dataSet props typecheck in the mobile app'
    ],
    breakingChanges: [],
    notes: 'Fixed native light-mode auth contrast and web logo selection'
  },
  '1.8.36': {
    version: '1.8.36',
    buildNumber: 202606182333,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed the Spanish native auth SMS prompt so the question reads correctly',
      'Kept the native auth flow copy aligned with the SMS fallback action'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.36 release'
  },
  '1.8.35': {
    version: '1.8.35',
    buildNumber: 202606182324,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed native magic link and Google sign-in handling so callback codes are exchanged for a session on Android',
      'Improved the native auth card layout and feedback messages so the flow stays centered and readable',
      'Added regression tests for native Supabase redirect and OAuth code exchange'
    ],
    breakingChanges: [],
    notes: 'Native auth flow fixes'
  },
  '1.8.34': {
    version: '1.8.34',
    buildNumber: 202606182301,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed the native testimonials avatar crash caused by an out-of-scope styles reference',
      'Added a regression test that renders the testimonials column without relying on React Native runtime internals'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.34 release'
  },
  '1.8.33': {
    version: '1.8.33',
    buildNumber: 202606182142,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed the native testimonials avatar crash caused by an out-of-scope styles reference',
      'Added a regression test that renders the testimonials column without relying on React Native runtime internals'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.33 release'
  },
  '1.8.32': {
    version: '1.8.32',
    buildNumber: 202606182112,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed the native testimonials avatar crash caused by an out-of-scope styles reference',
      'Added a regression test that renders the testimonials column without relying on React Native runtime internals'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.32 release'
  },
  '1.8.31': {
    version: '1.8.31',
    buildNumber: 202606182046,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed the native testimonials avatar crash caused by an out-of-scope styles reference',
      'Added a regression test that renders the testimonials column without relying on React Native runtime internals'
    ],
    breakingChanges: [],
    notes: 'Add focused mobile release typecheck gate'
  },
  '1.8.30': {
    version: '1.8.30',
    buildNumber: 202606182026,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed the native testimonials avatar crash caused by an out-of-scope styles reference',
      'Added a regression test that renders the testimonials column without relying on React Native runtime internals'
    ],
    breakingChanges: [],
    notes: 'Testimonials avatar crash fix'
  },
  '1.8.29': {
    version: '1.8.29',
    buildNumber: 202606181934,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Forced the web hero subtitle animation to stay white for proper contrast',
      'Cleaned up the web hero FlipWords timer so the subtitle animation does not leak on unmount'
    ],
    breakingChanges: [],
    notes: 'Web hero subtitle contrast fix'
  },
  '1.8.28': {
    version: '1.8.28',
    buildNumber: 202606181910,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Replaced the default Expo launcher icon with the HASHPASS brand mark',
      'Renamed the installed app and web install surfaces to HASHPASS',
      'Aligned Android adaptive icon and PWA install metadata with the HASHPASS brand'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.28 release'
  },
  '1.8.27': {
    version: '1.8.27',
    buildNumber: 202606181759,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Replaced the default Expo launcher icon with the HASHPASS brand mark',
      'Renamed the installed app and web install surfaces to HASHPASS',
      'Aligned Android adaptive icon and PWA install metadata with the HASHPASS brand'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.27 release'
  },
  '1.8.26': {
    version: '1.8.26',
    buildNumber: 202606181756,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Replaced the default Expo launcher icon with the HASHPASS brand mark',
      'Renamed the installed app and web install surfaces to HASHPASS',
      'Aligned Android adaptive icon and PWA install metadata with the HASHPASS brand'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.26 release'
  },
  '1.8.25': {
    version: '1.8.25',
    buildNumber: 202606181749,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Replaced the default Expo launcher icon with the HASHPASS brand mark',
      'Renamed the installed app and web install surfaces to HASHPASS',
      'Aligned Android adaptive icon and PWA install metadata with the HASHPASS brand'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.25 release'
  },
  '1.8.24': {
    version: '1.8.24',
    buildNumber: 202606181718,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Replaced the default Expo launcher icon with the HASHPASS brand mark',
      'Renamed the installed app and web install surfaces to HASHPASS',
      'Aligned Android adaptive icon and PWA install metadata with the HASHPASS brand'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.24 release'
  },
  '1.8.23': {
    version: '1.8.23',
    buildNumber: 202606181630,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Replaced the default Expo launcher icon with the HASHPASS brand mark',
      'Renamed the installed app and web install surfaces to HASHPASS',
      'Aligned Android adaptive icon and PWA install metadata with the HASHPASS brand'
    ],
    breakingChanges: [],
    notes: 'Android launcher branding refresh: HASHPASS name and icon'
  },
  '1.8.22': {
    version: '1.8.22',
    buildNumber: 202606181559,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.22 release'
  },
  '1.8.21': {
    version: '1.8.21',
    buildNumber: 202606180402,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.21 release'
  },
  '1.8.20': {
    version: '1.8.20',
    buildNumber: 202606180315,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.20 release'
  },
  '1.8.19': {
    version: '1.8.19',
    buildNumber: 202606180248,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.19 release'
  },
  '1.8.18': {
    version: '1.8.18',
    buildNumber: 202606180204,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.18 release'
  },
  '1.8.17': {
    version: '1.8.17',
    buildNumber: 202606180100,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.17 release'
  },
  '1.8.16': {
    version: '1.8.16',
    buildNumber: 202606180025,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.16 release'
  },
  '1.8.15': {
    version: '1.8.15',
    buildNumber: 202606180001,
    releaseDate: '2026-06-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.15 release'
  },
  '1.8.14': {
    version: '1.8.14',
    buildNumber: 202606172303,
    releaseDate: '2026-06-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.14 release'
  },
  '1.8.13': {
    version: '1.8.13',
    buildNumber: 202606172245,
    releaseDate: '2026-06-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.13 release'
  },
  '1.8.12': {
    version: '1.8.12',
    buildNumber: 202606172222,
    releaseDate: '2026-06-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.12 release'
  },
  '1.8.11': {
    version: '1.8.11',
    buildNumber: 202606172155,
    releaseDate: '2026-06-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.11 release'
  },
  '1.8.10': {
    version: '1.8.10',
    buildNumber: 202606172053,
    releaseDate: '2026-06-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.10 release'
  },
  '1.8.9': {
    version: '1.8.9',
    buildNumber: 202606171917,
    releaseDate: '2026-06-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.9 release'
  },
  '1.8.8': {
    version: '1.8.8',
    buildNumber: 202606171840,
    releaseDate: '2026-06-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.8 release'
  },
  '1.8.7': {
    version: '1.8.7',
    buildNumber: 202606171546,
    releaseDate: '2026-06-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.7 release'
  },
  '1.8.6': {
    version: '1.8.6',
    buildNumber: 202606171504,
    releaseDate: '2026-06-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.6 release'
  },
  '1.8.5': {
    version: '1.8.5',
    buildNumber: 202606162247,
    releaseDate: '2026-06-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Version 1.8.5 release'
  },
  '1.8.4': {
    version: '1.8.4',
    buildNumber: 202606160417,
    releaseDate: '2026-06-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only hostname and origin access in mobile auth and SSO startup paths so Android can launch without window crashes',
      'Hardened mobile Supabase profile hostname resolution when window.location is absent',
      'Added LICENSE NOTICE and TRADEMARKS.md files for the release'
    ],
    breakingChanges: [],
    notes: 'Harden Android startup hostname access and ship repository license/trademark docs'
  },
  '1.8.3': {
    version: '1.8.3',
    buildNumber: 202606160300,
    releaseDate: '2026-06-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added a startup version stamp to the mobile loading screen',
      'Hid the native splash earlier so the stamped React loading screen can render during startup',
      'Fell back to the injected release commit when git-info metadata is unknown'
    ],
    breakingChanges: [],
    notes: 'Add visible startup version stamp and surface the React loading screen earlier for mobile launch diagnostics'
  },
  '1.8.2': {
    version: '1.8.2',
    buildNumber: 202606160040,
    releaseDate: '2026-06-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added a tracked version badge to the root README',
      'Synced the root README latest changes block from CHANGELOG.md during releases',
      'Kept the Expo app version and release metadata aligned with the tracked package version'
    ],
    breakingChanges: [],
    notes: 'Fix mobile web black screen, update favicon URLs, and force Zustand middleware onto CJS for web rendering'
  },
  '1.8.1': {
    version: '1.8.1',
    buildNumber: 202606152327,
    releaseDate: '2026-06-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added a tracked version badge to the root README',
      'Synced the root README latest changes block from CHANGELOG.md during releases',
      'Kept the Expo app version and release metadata aligned with the tracked package version'
    ],
    breakingChanges: [],
    notes: 'README badge and changelog sync guard'
  },
  '1.8.0': {
    version: '1.8.0',
    buildNumber: 202606151947,
    releaseDate: '2026-06-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Guarded browser-only window access in mobile event and auth contexts to prevent Android startup crashes',
      'Hardened speaker avatar URL handling when image URLs are missing',
      'Switched the web app and PWA to public/favicon.ico for favicon assets'
    ],
    breakingChanges: [],
    notes: 'Android startup crash fix and favicon refresh'
  },
  '1.7.9': {
    version: '1.7.9',
    buildNumber: 202606100333,
    releaseDate: '2026-06-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Moved auth routing to generic /api/auth endpoints',
      'Centralized tenant resolution for auth provider selection',
      'Unified event auth detection through the shared tenant resolver',
      'Added runtime fallback for Better Auth URL bootstrap in web clients'
    ],
    breakingChanges: [],
    notes: 'Version 1.7.9 release'
  },
  '1.7.7': {
    version: '1.7.7',
    buildNumber: 202605140233,
    releaseDate: '2026-05-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Moved auth routing to generic /api/auth endpoints',
      'Centralized tenant resolution for auth provider selection',
      'Unified event auth detection through the shared tenant resolver',
      'Added runtime fallback for Better Auth URL bootstrap in web clients'
    ],
    breakingChanges: [],
    notes: 'Version 1.7.7 release'
  },
  '1.7.6': {
    version: '1.7.6',
    buildNumber: 202605120032,
    releaseDate: '2026-05-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Moved auth routing to generic /api/auth endpoints',
      'Centralized tenant resolution for auth provider selection',
      'Unified event auth detection through the shared tenant resolver',
      'Added runtime fallback for Better Auth URL bootstrap in web clients'
    ],
    breakingChanges: [],
    notes: 'Generic /api/auth routing and tenant-aware auth flow'
  },
  '1.7.5': {
    version: '1.7.5',
    buildNumber: 202605111848,
    releaseDate: '2026-05-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.7.5 release'
  },
  '1.7.2': {
    version: '1.7.2',
    buildNumber: 202605100823,
    releaseDate: '2026-05-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.7.2 release'
  },
  '1.7.1': {
    version: '1.7.1',
    buildNumber: 202605100720,
    releaseDate: '2026-05-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.7.1 release'
  },
  '1.7.0': {
    version: '1.7.0',
    buildNumber: 202605100708,
    releaseDate: '2026-05-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.7.0 release'
  },
  '1.6.135': {
    version: '1.6.135',
    buildNumber: 202605100702,
    releaseDate: '2026-05-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.135 release'
  },
  '1.6.134': {
    version: '1.6.134',
    buildNumber: 202605091949,
    releaseDate: '2026-05-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.134 release'
  },
  '1.6.133': {
    version: '1.6.133',
    buildNumber: 202605091909,
    releaseDate: '2026-05-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.133 release'
  },
  '1.6.132': {
    version: '1.6.132',
    buildNumber: 202605091717,
    releaseDate: '2026-05-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.132 release'
  },
  '1.6.131': {
    version: '1.6.131',
    buildNumber: 202605091631,
    releaseDate: '2026-05-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.131 release'
  },
  '1.6.130': {
    version: '1.6.130',
    buildNumber: 202605082041,
    releaseDate: '2026-05-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.130 release'
  },
  '1.6.129': {
    version: '1.6.129',
    buildNumber: 202605081554,
    releaseDate: '2026-05-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.129 release'
  },
  '1.6.128': {
    version: '1.6.128',
    buildNumber: 202605081547,
    releaseDate: '2026-05-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.128 release'
  },
  '1.6.127': {
    version: '1.6.127',
    buildNumber: 202602230129,
    releaseDate: '2026-02-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.127 release'
  },
  '1.6.126': {
    version: '1.6.126',
    buildNumber: 202602230047,
    releaseDate: '2026-02-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.126 release'
  },
  '1.6.125': {
    version: '1.6.125',
    buildNumber: 202602230002,
    releaseDate: '2026-02-23',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Landing UI polish: footer animated gradient, feature cards dark-mode/CTA consistency, and hover behavior fixes'
  },
  '1.6.124': {
    version: '1.6.124',
    buildNumber: 202602222150,
    releaseDate: '2026-02-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.124 release'
  },
  '1.6.123': {
    version: '1.6.123',
    buildNumber: 202602222148,
    releaseDate: '2026-02-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.123 release'
  },
  '1.6.122': {
    version: '1.6.122',
    buildNumber: 202602222107,
    releaseDate: '2026-02-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.122 release'
  },
  '1.6.121': {
    version: '1.6.121',
    buildNumber: 202602222101,
    releaseDate: '2026-02-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.121 release'
  },
  '1.6.120': {
    version: '1.6.120',
    buildNumber: 202602222045,
    releaseDate: '2026-02-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.120 release'
  },
  '1.6.119': {
    version: '1.6.119',
    buildNumber: 202602222023,
    releaseDate: '2026-02-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.119 release'
  },
  '1.6.118': {
    version: '1.6.118',
    buildNumber: 202602221954,
    releaseDate: '2026-02-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.118 release'
  },
  '1.6.117': {
    version: '1.6.117',
    buildNumber: 202602220533,
    releaseDate: '2026-02-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.117 release'
  },
  '1.6.116': {
    version: '1.6.116',
    buildNumber: 202602220434,
    releaseDate: '2026-02-22',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.116 release'
  },
  '1.6.113': {
    version: '1.6.113',
    buildNumber: 202511261143,
    releaseDate: '2025-11-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.113 release'
  },
  '1.6.112': {
    version: '1.6.112',
    buildNumber: 202511261115,
    releaseDate: '2025-11-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.112 release'
  },
  '1.6.111': {
    version: '1.6.111',
    buildNumber: 202511261059,
    releaseDate: '2025-11-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.111 release'
  },
  '1.6.110': {
    version: '1.6.110',
    buildNumber: 202511261035,
    releaseDate: '2025-11-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.110 release'
  },
  '1.6.109': {
    version: '1.6.109',
    buildNumber: 202511260947,
    releaseDate: '2025-11-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.109 release'
  },
  '1.6.108': {
    version: '1.6.108',
    buildNumber: 202511260943,
    releaseDate: '2025-11-26',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.108 release'
  },
  '1.6.107': {
    version: '1.6.107',
    buildNumber: 202511171850,
    releaseDate: '2025-11-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.107 release'
  },
  '1.6.106': {
    version: '1.6.106',
    buildNumber: 202511171850,
    releaseDate: '2025-11-17',
    releaseType: 'stable',
    environment: 'development',
    features: [],
    bugfixes: [
      'Added missing translations for version.status and version.statusSummary to all locales',
      'Added status section translations to ko, fr, pt, de locales',
      'Compiled i18n catalogs to fix uncompiled message warnings for notification types',
      'Fixed missing translations for status page (Estado del Sistema, Sin Datos)'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.106 release - Translation fixes and i18n catalog compilation'
  },
  '1.6.105': {
    version: '1.6.105',
    buildNumber: 202511171753,
    releaseDate: '2025-11-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.105 release'
  },
  '1.6.104': {
    version: '1.6.104',
    buildNumber: 202511171734,
    releaseDate: '2025-11-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.104 release'
  },
  '1.6.103': {
    version: '1.6.103',
    buildNumber: 202511170148,
    releaseDate: '2025-11-17',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.103 release'
  },
  '1.6.102': {
    version: '1.6.102',
    buildNumber: 202511161830,
    releaseDate: '2025-11-16',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Fixed'
  },
  '1.6.101': {
    version: '1.6.101',
    buildNumber: 202511152100,
    releaseDate: '2025-11-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Fixed'
  },
  '1.6.100': {
    version: '1.6.100',
    buildNumber: 202511152034,
    releaseDate: '2025-11-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Fixed'
  },
  '1.6.99': {
    version: '1.6.99',
    buildNumber: 202511152006,
    releaseDate: '2025-11-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Integrated'
  },
  '1.6.98': {
    version: '1.6.98',
    buildNumber: 202511151921,
    releaseDate: '2025-11-15',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Event'
  },
  '1.6.97': {
    version: '1.6.97',
    buildNumber: 202511141248,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.97 release'
  },
  '1.6.96': {
    version: '1.6.96',
    buildNumber: 202511141246,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.96 release'
  },
  '1.6.95': {
    version: '1.6.95',
    buildNumber: 202511141225,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.95 release'
  },
  '1.6.94': {
    version: '1.6.94',
    buildNumber: 202511141207,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.94 release'
  },
  '1.6.93': {
    version: '1.6.93',
    buildNumber: 202511141147,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.93 release'
  },
  '1.6.92': {
    version: '1.6.92',
    buildNumber: 202511141100,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [],
    bugfixes: [
      'Fixed auth login redirect loop on production by disabling detectSessionInUrl on web',
      'Optimized session verification timing - reduced from 7+ seconds to 2 seconds',
      'Added redirect throttling to prevent rapid redirect loops (5-second minimum)',
      'Fixed Supabase session detection conflicts with manual OAuth callback handling',
      'Improved auth flow reliability with better error handling and debugging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.92 release - Auth login loop fixes and optimizations'
  },
  '1.6.90': {
    version: '1.6.90',
    buildNumber: 202511141000,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed infinite redirect loop in OAuth callback handler',
      'Added safeNavigate helper to prevent redirecting to callback route',
      'Enhanced getRedirectPath to reject callback route redirects',
      'Fixed OAuth redirect detection to only trigger on wrong domain (auth.hashpass.co)',
      'Added redirect loop prevention checks in all navigation paths'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.90 release'
  },
  '1.6.88': {
    version: '1.6.88',
    buildNumber: 202511140839,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed infinite redirect loop in OAuth callback handler',
      'Added safeNavigate helper to prevent redirecting to callback route',
      'Enhanced getRedirectPath to reject callback route redirects',
      'Fixed OAuth redirect detection to only trigger on wrong domain (auth.hashpass.co)',
      'Added redirect loop prevention checks in all navigation paths'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.88 release'
  },
  '1.6.87': {
    version: '1.6.87',
    buildNumber: 202511140756,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed infinite redirect loop in OAuth callback handler',
      'Added safeNavigate helper to prevent redirecting to callback route',
      'Enhanced getRedirectPath to reject callback route redirects',
      'Fixed OAuth redirect detection to only trigger on wrong domain (auth.hashpass.co)',
      'Added redirect loop prevention checks in all navigation paths'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.87 release'
  },
  '1.6.86': {
    version: '1.6.86',
    buildNumber: 202511140650,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed infinite redirect loop in OAuth callback handler',
      'Added safeNavigate helper to prevent redirecting to callback route',
      'Enhanced getRedirectPath to reject callback route redirects',
      'Fixed OAuth redirect detection to only trigger on wrong domain (auth.hashpass.co)',
      'Added redirect loop prevention checks in all navigation paths'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.86 release'
  },
  '1.6.85': {
    version: '1.6.85',
    buildNumber: 202511140626,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed infinite redirect loop in OAuth callback handler',
      'Added safeNavigate helper to prevent redirecting to callback route',
      'Enhanced getRedirectPath to reject callback route redirects',
      'Fixed OAuth redirect detection to only trigger on wrong domain (auth.hashpass.co)',
      'Added redirect loop prevention checks in all navigation paths'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.85 release'
  },
  '1.6.84': {
    version: '1.6.84',
    buildNumber: 202511140509,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed infinite redirect loop in OAuth callback handler',
      'Added safeNavigate helper to prevent redirecting to callback route',
      'Enhanced getRedirectPath to reject callback route redirects',
      'Fixed OAuth redirect detection to only trigger on wrong domain (auth.hashpass.co)',
      'Added redirect loop prevention checks in all navigation paths'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.84 release'
  },
  '1.6.83': {
    version: '1.6.83',
    buildNumber: 202511140507,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed infinite redirect loop in OAuth callback handler',
      'Added safeNavigate helper to prevent redirecting to callback route',
      'Enhanced getRedirectPath to reject callback route redirects',
      'Fixed OAuth redirect detection to only trigger on wrong domain (auth.hashpass.co)',
      'Added redirect loop prevention checks in all navigation paths'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.83 release'
  },
  '1.6.82': {
    version: '1.6.82',
    buildNumber: 202511140006,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [],
    bugfixes: [
      'Fixed infinite redirect loop in OAuth callback handler',
      'Added safeNavigate helper to prevent redirecting to callback route',
      'Enhanced getRedirectPath to reject callback route redirects',
      'Fixed OAuth redirect detection to only trigger on wrong domain (auth.hashpass.co)',
      'Added redirect loop prevention checks in all navigation paths'
    ],
    breakingChanges: [],
    notes: 'Fixed OAuth infinite redirect loop on production'
  },
  '1.6.81': {
    version: '1.6.81',
    buildNumber: 202511140404,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Updated welcome email logic to use email tracking flag (user_email_tracking table) instead of user creation date check',
      'Fixed welcome email being sent to existing users by checking database flag instead of 24-hour creation window'
    ],
    breakingChanges: [],
    notes: 'Updated'
  },
  '1.6.80': {
    version: '1.6.80',
    buildNumber: 202511140402,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [],
    bugfixes: [
      'Updated welcome email logic to use email tracking flag (user_email_tracking table) instead of user creation date check',
      'Fixed welcome email being sent to existing users by checking database flag instead of 24-hour creation window'
    ],
    breakingChanges: [],
    notes: 'Updated welcome email logic to use email tracking flag instead of user creation date check'
  },
  '1.6.79': {
    version: '1.6.79',
    buildNumber: 202511140142,
    releaseDate: '2025-11-14',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.79 release'
  },
  '1.6.78': {
    version: '1.6.78',
    buildNumber: 202511132154,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.78 release'
  },
  '1.6.77': {
    version: '1.6.77',
    buildNumber: 202511132133,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.77 release'
  },
  '1.6.76': {
    version: '1.6.76',
    buildNumber: 202511132114,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.76 release'
  },
  '1.6.73': {
    version: '1.6.73',
    buildNumber: 202511131938,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.73 release'
  },
  '1.6.72': {
    version: '1.6.72',
    buildNumber: 202511131925,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.72 release'
  },
  '1.6.71': {
    version: '1.6.71',
    buildNumber: 202511131845,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.71 release'
  },
  '1.6.70': {
    version: '1.6.70',
    buildNumber: 202511131825,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.70 release'
  },
  '1.6.69': {
    version: '1.6.69',
    buildNumber: 202511131746,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.69 release'
  },
  '1.6.68': {
    version: '1.6.68',
    buildNumber: 202511131739,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.68 release'
  },
  '1.6.67': {
    version: '1.6.67',
    buildNumber: 202511131712,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.67 release'
  },
  '1.6.65': {
    version: '1.6.65',
    buildNumber: 202511131611,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.65 release'
  },
  '1.6.64': {
    version: '1.6.64',
    buildNumber: 202511131557,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from ',
      'Fixed meeting status showing ',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.64 release'
  },
  '1.6.62': {
    version: '1.6.62',
    buildNumber: 202511131200,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    features: [
      'Added requester information display in meeting details (name, avatar, title, company)',
      'Moved chat title to navigation bar for better UX',
      'Improved meeting status display with proper status handling (confirmed, tentative, etc.)'
    ],
    bugfixes: [
      'Fixed chat avatar always showing speaker avatar correctly',
      'Fixed meeting detail title from "Meeting Request Details" to "Meeting Details"',
      'Fixed meeting status showing "TENTATIVE" when meetings are actually "CONFIRMED"',
      'Updated meetings in database from tentative to confirmed status for accepted requests',
      'Fixed meeting status color and icon mapping for all meeting statuses',
      'Fixed requester information not displaying in meeting details'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.62 release - Meeting details improvements and chat UI fixes'
  },
  '1.6.61': {
    version: '1.6.61',
    buildNumber: 202511130935,
    releaseDate: '2025-11-13',
    releaseType: 'stable',
    environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    features: [
      'Added chat last seen tracking system - tracks when users view meeting chats',
      'Added automatic notifications for incoming chat messages (only when user is not actively viewing)',
      'Added chat header with participant info, avatar, and last seen status',
      'Added online indicator (green dot) for active participants',
      'Improved chat UI with better message bubble styling and spacing',
      'Added empty state for chat when no messages exist'
    ],
    bugfixes: [
      'Fixed avatar display issues - corrected avatar assignment for own vs incoming messages',
      'Fixed message positioning and alignment in chat bubbles',
      'Fixed realtime notifications not appearing in notification center',
      'Fixed missing useNotifications import causing runtime error',
      'Improved message duplicate detection and removal',
      'Enhanced message bubble styling with better borders and shadows'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.61 release - Chat improvements with last seen tracking, notifications, and enhanced UI'
  },
  '1.6.60': {
    version: '1.6.60',
    buildNumber: 202511121828,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added active speaker badges to all speaker cards (green dot + Active label)',
      'Added active speakers filter in unified filter component',
      'Added active speakers count to EventBanner subtitle'
    ],
    bugfixes: [
      'Fixed speaker avatar loading logic - simplified conditions for better reliability',
      'Improved image loading UX - shows with 0.5 opacity while loading',
      'Fixed avatar component state management - removed blocking conditions',
      'Improved speaker card design - better shadows, typography, and spacing',
      'Fixed Metro middleware asset serving with debug logging'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.60 release - Active speaker badges, improved avatar loading, and enhanced UI'
  },
  '1.6.59': {
    version: '1.6.59',
    buildNumber: 202511121744,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [],
    bugfixes: [
      'Fixed speaker avatar loading to show loader first, then fallback to initials',
      'Fixed Metro middleware to allow Expo asset requests (fonts) to pass through',
      'Improved avatar loading state management - only show loader when URLs are available',
      'Fixed avatar component to properly normalize imageUrl (null/undefined/empty string handling)',
      'Fixed Metro asset resolver to distinguish between Expo assets and custom assets',
      'Added support for font file types (.ttf, .woff, .woff2) in Metro middleware'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.59 release - Avatar loading improvements and Metro asset handling fixes'
  },
  '1.6.58': {
    version: '1.6.58',
    buildNumber: 202511121726,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [],
    bugfixes: [
      'Fixed avatar loading stuck on loading state',
      'Fixed infinite loop in SpeakerAvatar component (Maximum update depth exceeded)',
      'Fixed Metro asset resolver trying to scan wrong directory for /assets/ requests',
      'Improved avatar loading logic with proper state management and refs',
      'Fixed onLoad/onError callbacks not firing by always rendering Image component',
      'Added loadSuccessRef to track successful image loads',
      'Fixed Metro middleware to handle /assets/ requests before asset resolver',
      'Improved error handling and fallback logic for avatar loading'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.58 release - Avatar loading fixes and Metro configuration improvements'
  },
  '1.6.57': {
    version: '1.6.57',
    buildNumber: 202511122205,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed OTP verification redirect issue on production',
      'Added session verification before navigation after OTP verification',
      'Improved redirect timing to ensure session is fully established',
      'Added proper loading state management during OTP verification'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.57 release'
  },
  '1.6.56': {
    version: '1.6.56',
    buildNumber: 202511122157,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed OTP verification redirect issue on production',
      'Added session verification before navigation after OTP verification',
      'Improved redirect timing to ensure session is fully established',
      'Added proper loading state management during OTP verification'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.56 release'
  },
  '1.6.55': {
    version: '1.6.55',
    buildNumber: 202511122142,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed OTP verification redirect issue on production',
      'Added session verification before navigation after OTP verification',
      'Improved redirect timing to ensure session is fully established',
      'Added proper loading state management during OTP verification'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.55 release'
  },
  '1.6.54': {
    version: '1.6.54',
    buildNumber: 202511122138,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed OTP verification redirect issue on production',
      'Added session verification before navigation after OTP verification',
      'Improved redirect timing to ensure session is fully established',
      'Added proper loading state management during OTP verification'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.54 release'
  },
  '1.6.53': {
    version: '1.6.53',
    buildNumber: 202511122104,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed OTP verification redirect issue on production',
      'Added session verification before navigation after OTP verification',
      'Improved redirect timing to ensure session is fully established',
      'Added proper loading state management during OTP verification'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.53 release'
  },
  '1.6.52': {
    version: '1.6.52',
    buildNumber: 202511122042,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed OTP verification redirect issue on production',
      'Added session verification before navigation after OTP verification',
      'Improved redirect timing to ensure session is fully established',
      'Added proper loading state management during OTP verification'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.52 release'
  },
  '1.6.51': {
    version: '1.6.51',
    buildNumber: 202511122033,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      // No new features
    ],
    bugfixes: [
      'Fixed OTP verification redirect issue on production',
      'Added session verification before navigation after OTP verification',
      'Improved redirect timing to ensure session is fully established',
      'Added proper loading state management during OTP verification'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.51 release'
  },
  '1.6.50': {
    version: '1.6.50',
    buildNumber: 202511121501,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [],
    bugfixes: [
      'Fixed OTP verification redirect issue on production',
      'Added session verification before navigation after OTP verification',
      'Improved redirect timing to ensure session is fully established',
      'Added proper loading state management during OTP verification'
    ],
    breakingChanges: [],
    notes: 'Fixed OTP authentication redirect issue on production'
  },
  '1.6.49': {
    version: '1.6.49',
    buildNumber: 202511121924,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.49 release'
  },
  '1.6.48': {
    version: '1.6.48',
    buildNumber: 202511121902,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.48 release'
  },
  '1.6.47': {
    version: '1.6.47',
    buildNumber: 202511121745,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.47 release'
  },
  '1.6.46': {
    version: '1.6.46',
    buildNumber: 202511121704,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.46 release'
  },
  '1.6.45': {
    version: '1.6.45',
    buildNumber: 202511121456,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.45 release'
  },
  '1.6.44': {
    version: '1.6.44',
    buildNumber: 202511121434,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.44 release'
  },
  '1.6.43': {
    version: '1.6.43',
    buildNumber: 202511121339,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.43 release'
  },
  '1.6.42': {
    version: '1.6.42',
    buildNumber: 202511121336,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.42 release'
  },
  '1.6.41': {
    version: '1.6.41',
    buildNumber: 202511121314,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.41 release'
  },
  '1.6.40': {
    version: '1.6.40',
    buildNumber: 202511121310,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.40 release'
  },
  '1.6.39': {
    version: '1.6.39',
    buildNumber: 202511121245,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.39 release'
  },
  '1.6.38': {
    version: '1.6.38',
    buildNumber: 202511121240,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.38 release'
  },
  '1.6.37': {
    version: '1.6.37',
    buildNumber: 202511121223,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.37 release'
  },
  '1.6.36': {
    version: '1.6.36',
    buildNumber: 202511120912,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Refactored version system to use version.ts as single source of truth',
      'Updated versionService to read directly from version.ts instead of versions.json',
      'Improved version display accuracy in sidebar'
    ],
    bugfixes: [
      'Fixed sidebar version display showing stale/incorrect data',
      'Fixed versionService reading from outdated versions.json file',
      'Ensured version display always shows current version from source of truth'
    ],
    breakingChanges: [],
    notes: 'Fixed version display system and established single source of truth'
  },
  '1.6.35': {
    version: '1.6.35',
    buildNumber: 202511120857,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.35 release'
  },
  '1.6.34': {
    version: '1.6.34',
    buildNumber: 202511120834,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.34 release'
  },
  '1.6.33': {
    version: '1.6.33',
    buildNumber: 202511120823,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.33 release'
  },
  '1.6.32': {
    version: '1.6.32',
    buildNumber: 202511120758,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.32 release'
  },
  '1.6.31': {
    version: '1.6.31',
    buildNumber: 202511120733,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.31 release'
  },
  '1.6.30': {
    version: '1.6.30',
    buildNumber: 202511120648,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.30 release'
  },
  '1.6.29': {
    version: '1.6.29',
    buildNumber: 202511120601,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.29 release'
  },
  '1.6.28': {
    version: '1.6.28',
    buildNumber: 202511120547,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.28 release'
  },
  '1.6.26': {
    version: '1.6.26',
    buildNumber: 202511120547,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.26 release'
  },
  '1.6.25': {
    version: '1.6.25',
    buildNumber: 202511120545,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.25 release'
  },
  '1.6.27': {
    version: '1.6.27',
    buildNumber: 202511120508,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.27 release'
  },
'1.6.23': {
    version: '1.6.23',
    buildNumber: 202511120431,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.23 release'
  },
'1.6.24': {
    version: '1.6.24',
    buildNumber: 202511120416,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.24 release'
  },
'1.6.22': {
    version: '1.6.22',
    buildNumber: 202511120256,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.22 release'
  },
  '1.6.21': {
    version: '1.6.21',
    buildNumber: 202511120045,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.21 release'
  },
  '1.6.20': {
    version: '1.6.20',
    buildNumber: 202511120030,
    releaseDate: '2025-11-12',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.20 release'
  },
  '1.6.19': {
    version: '1.6.19',
    buildNumber: 202511112015,
    releaseDate: '2025-11-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.19 release'
  },
  '1.6.18': {
    version: '1.6.18',
    buildNumber: 202511111958,
    releaseDate: '2025-11-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.18 release'
  },
  '1.6.17': {
    version: '1.6.17',
    buildNumber: 202511111952,
    releaseDate: '2025-11-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.17 release'
  },
  '1.6.16': {
    version: '1.6.16',
    buildNumber: 202511111952,
    releaseDate: '2025-11-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.16 release'
  },
  '1.6.14': {
    version: '1.6.14',
    buildNumber: 202511110654,
    releaseDate: '2025-11-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.14 release'
  },
  '1.6.13': {
    version: '1.6.13',
    buildNumber: 202511110640,
    releaseDate: '2025-11-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.13 release'
  },
  '1.6.12': {
    version: '1.6.12',
    buildNumber: 202511110614,
    releaseDate: '2025-11-11',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.12 release'
  },
  '1.6.11': {
    version: '1.6.11',
    buildNumber: 202511102042,
    releaseDate: '2025-11-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.11 release'
  },
  '1.6.10': {
    version: '1.6.10',
    buildNumber: 202511101904,
    releaseDate: '2025-11-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.10 release'
  },
  '1.6.9': {
    version: '1.6.9',
    buildNumber: 202511101015,
    releaseDate: '2025-11-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.9 release'
  },
  '1.6.8': {
    version: '1.6.8',
    buildNumber: 202511100828,
    releaseDate: '2025-11-10',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.8 release'
  },
  '1.6.7': {
    version: '1.6.7',
    buildNumber: 202511092344,
    releaseDate: '2025-11-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Storybook'
  },
  '1.6.6': {
    version: '1.6.6',
    buildNumber: 202511092132,
    releaseDate: '2025-11-09',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.6 release'
  },
  '1.6.5': {
    version: '1.6.5',
    buildNumber: 202511081641,
    releaseDate: '2025-11-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.5 release'
  },
  '1.6.4': {
    version: '1.6.4',
    buildNumber: 202511080702,
    releaseDate: '2025-11-08',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.4 release'
  },
  '1.6.3': {
    version: '1.6.3',
    buildNumber: 202511072207,
    releaseDate: '2025-11-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.3 release'
  },
  '1.6.2': {
    version: '1.6.2',
    buildNumber: 202511072038,
    releaseDate: '2025-11-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.2 release'
  },
  '1.6.1': {
    version: '1.6.1',
    buildNumber: 202511072036,
    releaseDate: '2025-11-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.1 release'
  },
  '1.6.0': {
    version: '1.6.0',
    buildNumber: 202511070811,
    releaseDate: '2025-11-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Version 1.6.0 release'
  },
  '1.5.16': {
    version: '1.5.16',
    buildNumber: 202511070644,
    releaseDate: '2025-11-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Added email provider detection with clickable links in toasts, fixed pass creation for deleted users, improved delete account flow with OTP verification, fixed cancel meeting request function, and updated meeting request labels in speaker view'
  },
  '1.5.15': {
    version: '1.5.15',
    buildNumber: 202511070329,
    releaseDate: '2025-11-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Fixed blocked users loading issue, improved dark mode contrast, added mute functionality, and fixed duplicate navigation bar'
  },
  '1.5.14': {
    version: '1.5.14',
    buildNumber: 202511070301,
    releaseDate: '2025-11-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Removed tutorial buttons from explore and networking screens, tutorials now auto-start automatically'
  },
  '1.5.13': {
    version: '1.5.13',
    buildNumber: 202511070249,
    releaseDate: '2025-11-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Improved toast styling to match theme colors and enhance text contrast'
  },
'1.5.12': {
    version: '1.5.12',
    buildNumber: 202511070059,
    releaseDate: '2025-11-07',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Added Privacy/Terms modal component for in-app viewing',
      'Improved mobile responsiveness for theme/language switcher on auth page'
    ],
    bugfixes: [
      'Fixed theme and language switcher overlapping with auth card on mobile views',
      'Replaced navigation with modal for privacy and terms links on auth screen'
    ],
    breakingChanges: [],
    notes: 'Fixed mobile overlap issue and added privacy/terms modal'
  },
  '1.5.11': {
    version: '1.5.11',
    buildNumber: 202511062244,
    releaseDate: '2025-11-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.11 release'
  },
  '1.5.9': {
    version: '1.5.9',
    buildNumber: 202511062041,
    releaseDate: '2025-11-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.9 release'
  },
  '1.5.8': {
    version: '1.5.8',
    buildNumber: 202511061859,
    releaseDate: '2025-11-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.8 release'
  },
  '1.5.7': {
    version: '1.5.7',
    buildNumber: 202511061751,
    releaseDate: '2025-11-06',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.7 release'
  },
  '1.5.6': {
    version: '1.5.6',
    buildNumber: 202511052256,
    releaseDate: '2025-11-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.6 release'
  },
  '1.5.5': {
    version: '1.5.5',
    buildNumber: 202511052229,
    releaseDate: '2025-11-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.5 release'
  },
  '1.5.4': {
    version: '1.5.4',
    buildNumber: 202511050332,
    releaseDate: '2025-11-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.4 release'
  },
  '1.5.3': {
    version: '1.5.3',
    buildNumber: 202511050324,
    releaseDate: '2025-11-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.3 release'
  },
  '1.5.2': {
    version: '1.5.2',
    buildNumber: 202511050316,
    releaseDate: '2025-11-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.2 release'
  },
  '1.5.1': {
    version: '1.5.1',
    buildNumber: 202511050304,
    releaseDate: '2025-11-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.1 release'
  },
  '1.5.0': {
    version: '1.5.0',
    buildNumber: 202511050249,
    releaseDate: '2025-11-05',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.5.0 release'
  },
  '1.4.9': {
    version: '1.4.9',
    buildNumber: 202511041603,
    releaseDate: '2025-11-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Improved language switching with smooth updates without remounting',
      'Enhanced I18nProvider to handle locale changes reactively',
      'Added useLingui hook to explore component for proper translation updates'
    ],
    bugfixes: [
      'Fixed language switching not updating explorer section immediately',
      'Fixed locale changes requiring page reload to see translations',
      'Improved translation reactivity without component remounting'
    ],
    breakingChanges: [],
    notes: 'Version 1.4.9 release - Improved language switching experience'
  },
  '1.4.8': {
    version: '1.4.8',
    buildNumber: 202511040915,
    releaseDate: '2025-11-04',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'HASHPASS logo clickable with zoom animation - navigates to home page',
      'Mouse wheel scroll support for Quick Access section on explore page',
      'Snap-to-interval scrolling for Quick Access cards matching networking center behavior'
    ],
    bugfixes: [
      'Fixed admin status check error (PGRST116) - multiple rows returned issue',
      'Fixed QR code authentication error - wait for auth to finish loading',
      'Fixed arrow button scrolling on small viewports in Quick Access section',
      'Fixed HASHPASS logo card background to not be affected by sidebar animation'
    ],
    breakingChanges: [],
    notes: 'Version 1.4.8 release'
  },
  '1.4.7': {
    version: '1.4.7',
    buildNumber: 202511030135,
    releaseDate: '2025-11-03',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'HASHPASS logo clickable with zoom animation - navigates to home page',
      'Mouse wheel scroll support for Quick Access section on explore page',
      'Snap-to-interval scrolling for Quick Access cards matching networking center behavior'
    ],
    bugfixes: [
      'Fixed admin status check error (PGRST116) - multiple rows returned issue',
      'Fixed QR code authentication error - wait for auth to finish loading',
      'Fixed arrow button scrolling on small viewports in Quick Access section',
      'Fixed HASHPASS logo card background to not be affected by sidebar animation'
    ],
    breakingChanges: [],
    notes: 'Version 1.4.7 release'
  },
  '1.4.6': {
    version: '1.4.6',
    buildNumber: 202511022340,
    releaseDate: '2025-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'HASHPASS logo clickable with zoom animation - navigates to home page',
      'Mouse wheel scroll support for Quick Access section on explore page',
      'Snap-to-interval scrolling for Quick Access cards matching networking center behavior'
    ],
    bugfixes: [
      'Fixed admin status check error (PGRST116) - multiple rows returned issue',
      'Fixed QR code authentication error - wait for auth to finish loading',
      'Fixed arrow button scrolling on small viewports in Quick Access section',
      'Fixed HASHPASS logo card background to not be affected by sidebar animation'
    ],
    breakingChanges: [],
    notes: 'Version 1.4.6 release'
  },
  '1.4.4': {
    version: '1.4.4',
    buildNumber: 202511020451,
    releaseDate: '2025-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'HASHPASS logo clickable with zoom animation - navigates to home page',
      'Mouse wheel scroll support for Quick Access section on explore page',
      'Snap-to-interval scrolling for Quick Access cards matching networking center behavior'
    ],
    bugfixes: [
      'Fixed admin status check error (PGRST116) - multiple rows returned issue',
      'Fixed QR code authentication error - wait for auth to finish loading',
      'Fixed arrow button scrolling on small viewports in Quick Access section',
      'Fixed HASHPASS logo card background to not be affected by sidebar animation'
    ],
    breakingChanges: [],
    notes: 'Version 1.4.4 release'
  },
  '1.4.3': {
    version: '1.4.3',
    buildNumber: 202511020310,
    releaseDate: '2025-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'HASHPASS logo clickable with zoom animation - navigates to home page',
      'Mouse wheel scroll support for Quick Access section on explore page',
      'Snap-to-interval scrolling for Quick Access cards matching networking center behavior'
    ],
    bugfixes: [
      'Fixed admin status check error (PGRST116) - multiple rows returned issue',
      'Fixed QR code authentication error - wait for auth to finish loading',
      'Fixed arrow button scrolling on small viewports in Quick Access section',
      'Fixed HASHPASS logo card background to not be affected by sidebar animation'
    ],
    breakingChanges: [],
    notes: 'Version 1.4.3 release'
  },
  '1.4.2': {
    version: '1.4.2',
    buildNumber: 202511012207,
    releaseDate: '2025-11-01',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'HASHPASS logo clickable with zoom animation - navigates to home page',
      'Mouse wheel scroll support for Quick Access section on explore page',
      'Snap-to-interval scrolling for Quick Access cards matching networking center behavior'
    ],
    bugfixes: [
      'Fixed admin status check error (PGRST116) - multiple rows returned issue',
      'Fixed QR code authentication error - wait for auth to finish loading',
      'Fixed arrow button scrolling on small viewports in Quick Access section',
      'Fixed HASHPASS logo card background to not be affected by sidebar animation'
    ],
    breakingChanges: [],
    notes: 'Version 1.4.2 release - UI improvements and bug fixes'
  },
  '1.4.1': {
    version: '1.4.1',
    buildNumber: 202511020246,
    releaseDate: '2025-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Unified LoadingScreen component for consistent loading states across the app',
      'Integrated LoadingScreen in networking, agenda, and speakers screens',
      'Global loader implementation for agenda screen to prevent banner expansion issues'
    ],
    bugfixes: [
      'Fixed LoadingScreen subtitle undefined error in getStyles function',
      'Fixed agenda banner expansion issue during initial loading',
      'Fixed missing LoadingScreen import in speakers calendar component',
      'Fixed loader not showing at beginning of agenda screen causing banner to expand'
    ],
    breakingChanges: [],
    notes: 'Version 1.4.1 release'
  },
  '1.4.0': {
    version: '1.4.0',
    buildNumber: 202511020054,
    releaseDate: '2025-11-02',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Unified LoadingScreen component for consistent loading states across the app',
      'Integrated LoadingScreen in networking, agenda, and speakers screens',
      'Global loader implementation for agenda screen to prevent banner expansion issues'
    ],
    bugfixes: [
      'Fixed LoadingScreen subtitle undefined error in getStyles function',
      'Fixed agenda banner expansion issue during initial loading',
      'Fixed missing LoadingScreen import in speakers calendar component',
      'Fixed loader not showing at beginning of agenda screen causing banner to expand'
    ],
    breakingChanges: [],
    notes: 'Version 1.4.0 release'
  },
'1.3.9': {
    version: '1.3.9',
    buildNumber: 202510310833,
    releaseDate: '2025-10-31',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Unified LoadingScreen component for consistent loading states across the app',
      'Integrated LoadingScreen in networking, agenda, and speakers screens',
      'Global loader implementation for agenda screen to prevent banner expansion issues'
    ],
    bugfixes: [
      'Fixed LoadingScreen subtitle undefined error in getStyles function',
      'Fixed agenda banner expansion issue during initial loading',
      'Fixed missing LoadingScreen import in speakers calendar component',
      'Fixed loader not showing at beginning of agenda screen causing banner to expand'
    ],
    breakingChanges: [],
    notes: 'Version 1.3.9 release - Unified loading experience across all screens'
  },
  '1.3.8': {
    version: '1.3.8',
    buildNumber: 202510310801,
    releaseDate: '2025-10-31',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'User pass management system',
      'BSL 2025 event integration',
      'Speaker profile system with avatars',
      'Event agenda with live updates',
      'Unified search and filter system',
      'Dark mode support',
      'Event banner component',
      'Pass card UI with BSL branding',
      'Agenda tabbed interface',
      'Real-time countdown system'
    ],
    bugfixes: [
      'Fixed SVG logo rendering issues',
      'Resolved TypeScript undefined property errors',
      'Fixed agenda data grouping logic',
      'Corrected speaker count discrepancies',
      'Fixed dark mode contrast issues',
      'Resolved navigation routing problems'
    ],
    breakingChanges: [],
    notes: 'Version 1.3.8 release'
  },
  '1.3.7': {
    version: '1.3.7',
    buildNumber: 202510310647,
    releaseDate: '2025-10-31',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'User pass management system',
      'BSL 2025 event integration',
      'Speaker profile system with avatars',
      'Event agenda with live updates',
      'Unified search and filter system',
      'Dark mode support',
      'Event banner component',
      'Pass card UI with BSL branding',
      'Agenda tabbed interface',
      'Real-time countdown system'
    ],
    bugfixes: [
      'Fixed SVG logo rendering issues',
      'Resolved TypeScript undefined property errors',
      'Fixed agenda data grouping logic',
      'Corrected speaker count discrepancies',
      'Fixed dark mode contrast issues',
      'Resolved navigation routing problems'
    ],
    breakingChanges: [],
    notes: 'Version 1.3.7 release'
  },
  '1.3.6': {
    version: '1.3.6',
    buildNumber: 202510310635,
    releaseDate: '2025-10-31',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'User pass management system',
      'BSL 2025 event integration',
      'Speaker profile system with avatars',
      'Event agenda with live updates',
      'Unified search and filter system',
      'Dark mode support',
      'Event banner component',
      'Pass card UI with BSL branding',
      'Agenda tabbed interface',
      'Real-time countdown system'
    ],
    bugfixes: [
      'Fixed SVG logo rendering issues',
      'Resolved TypeScript undefined property errors',
      'Fixed agenda data grouping logic',
      'Corrected speaker count discrepancies',
      'Fixed dark mode contrast issues',
      'Resolved navigation routing problems'
    ],
    breakingChanges: [],
    notes: 'Version 1.3.6 release'
  },
  '1.3.5': {
    version: '1.3.5',
    buildNumber: 202510310540,
    releaseDate: '2025-10-31',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'User pass management system',
      'BSL 2025 event integration',
      'Speaker profile system with avatars',
      'Event agenda with live updates',
      'Unified search and filter system',
      'Dark mode support',
      'Event banner component',
      'Pass card UI with BSL branding',
      'Agenda tabbed interface',
      'Real-time countdown system'
    ],
    bugfixes: [
      'Fixed SVG logo rendering issues',
      'Resolved TypeScript undefined property errors',
      'Fixed agenda data grouping logic',
      'Corrected speaker count discrepancies',
      'Fixed dark mode contrast issues',
      'Resolved navigation routing problems'
    ],
    breakingChanges: [],
    notes: 'Version 1.3.5 release'
  },
'1.3.4': {
    version: '1.3.4',
    buildNumber: 202510302121,
    releaseDate: '2025-10-30',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'User pass management system',
      'BSL 2025 event integration',
      'Speaker profile system with avatars',
      'Event agenda with live updates',
      'Unified search and filter system',
      'Dark mode support',
      'Event banner component',
      'Pass card UI with BSL branding',
      'Agenda tabbed interface',
      'Real-time countdown system'
    ],
    bugfixes: [
      'Fixed SVG logo rendering issues',
      'Resolved TypeScript undefined property errors',
      'Fixed agenda data grouping logic',
      'Corrected speaker count discrepancies',
      'Fixed dark mode contrast issues',
      'Resolved navigation routing problems'
    ],
    breakingChanges: [],
    notes: 'Version 1.3.4 release'
  },
  '1.3.2': {
    version: '1.3.2',
    buildNumber: 202510272149,
    releaseDate: '2025-10-27',
    releaseType: 'stable',
    environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    features: [
      'Automated version management and changelog updates',
      'Improved version display in UI'
    ],
    bugfixes: [
      'Fixed version history dates and formatting',
      'Updated version display to show correct information'
    ],
    breakingChanges: [],
    notes: 'Updated version display and changelog automation with fixed version history'
  },
  '1.2.9': {
    version: '1.2.9',
    buildNumber: 202510261852,
    releaseDate: '2025-10-26',
    releaseType: 'stable',
    environment: 'production',
    features: [],
    bugfixes: [
      'Fixed TypeScript error where "event" was possibly null in agenda.tsx',
      'Updated dependency array to use optional chaining for event.agenda'
    ],
    breakingChanges: [],
    notes: 'Fixed TypeScript errors and improved error handling'
  },
  '1.2.3': {
    version: '1.2.3',
    buildNumber: 202510181800,
    releaseDate: '2025-10-18',
    releaseType: 'stable',
    environment: 'development',
    features: [
      'Complete networking center with horizontal scrolling',
      'My Requests view for managing sent meeting requests',
      'My Schedule view for scheduled meetings',
      'System Analytics with comprehensive statistics',
      'Blocked Users management system',
      'Enhanced networking statistics and insights',
      'Speaker dashboard for incoming request management',
      'Real-time networking activity tracking'
    ],
    bugfixes: [],
    breakingChanges: [],
    notes: 'Major networking system update with comprehensive meeting request management and analytics'
  },
  '1.2.2': {
    version: '1.2.2',
    buildNumber: 202510151600,
    releaseDate: '2025-10-15',
    releaseType: 'stable',
    environment: 'production',
    features: [],
    bugfixes: [
      'Fixed critical 404 errors in Supabase meeting request system',
      'Resolved database type mismatches',
      'Fixed Lambda deployment parameter issues',
      'Updated AWS SDK to v3 for better performance',
      'Resolved CloudFormation stack deployment errors',
      'Fixed 404 errors in Supabase database functions',
      'Resolved UUID/TEXT type mismatch in meeting request system',
      'Fixed can_make_meeting_request function type casting issues',
      'Updated database functions to handle mixed column types properly'
    ],
    breakingChanges: [],
    notes: 'Fixed critical 404 errors in Supabase meeting request system and resolved database type mismatches'
  },
  '1.2.1': {
    version: '1.2.1',
    buildNumber: 202510151510,
    releaseDate: '2025-10-15',
    releaseType: 'stable',
    environment: 'production',
    features: [],
    bugfixes: [
      'Fixed React Navigation headerBackTitleVisible property error',
      'Fixed headerStyle borderBottomWidth property error',
      'Fixed pass number display showing "unknown" in explorer view',
      'Fixed speaker dashboard loading stuck issue',
      'Fixed get_speaker_meeting_requests SQL GROUP BY error',
      'Improved networking icon visibility in quick access menu'
    ],
    breakingChanges: [],
    notes: 'UI display fixes and automatic version management'
  },
  '1.2.0': {
    version: '1.2.0',
    buildNumber: 202501150000,
    releaseDate: '2025-01-15',
    releaseType: 'stable',
    environment: 'production',
    features: [
      'User pass management system with database integration',
      'BSL 2025 event integration with live agenda updates',
      'Speaker profile system with avatar support and search functionality',
      'Event agenda with tabbed interface and real-time countdown',
      'Unified search and filter system across all views',
      'Dark mode support with proper contrast adjustments',
      'Event banner component for consistent branding',
      'Pass card UI with BSL2025 branding and logo seal',
      'Real-time countdown system for event timing',
      'Version tracking and display system'
    ],
    bugfixes: [
      'Fixed SVG logo rendering issues by implementing text-based fallback',
      'Resolved TypeScript undefined property errors with proper null checking',
      'Fixed agenda data grouping logic for proper day distribution',
      'Corrected speaker count discrepancies and duplicate entries',
      'Fixed dark mode contrast issues across all components',
      'Resolved navigation routing problems between views',
      'Fixed alphabetical dividers in speaker list',
      'Corrected filter and search system consistency'
    ],
    breakingChanges: [],
    notes: 'Initial beta release with core event features'
  }
};

// Version Utilities
export const getVersionInfo = (version?: string): VersionInfo => {
  if (version && VERSION_HISTORY[version]) {
    return VERSION_HISTORY[version];
  }
  return CURRENT_VERSION;
};

export const getLatestVersion = (): VersionInfo => {
  return CURRENT_VERSION;
};

export const getVersionHistory = (): VersionInfo[] => {
  return Object.values(VERSION_HISTORY).sort((a, b) => 
    new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
  );
};

export const getVersionBadgeColor = (releaseType: VersionInfo['releaseType']): string => {
  switch (releaseType) {
    case 'stable': return '#34A853';
    case 'beta': return '#007AFF';
    case 'rc': return '#FF9500';
    case 'alpha': return '#FF3B30';
    default: return '#8E8E93';
  }
};

export const getVersionBadgeText = (releaseType: VersionInfo['releaseType']): string => {
  return releaseType.toUpperCase();
};

// Environment Configuration
export const ENVIRONMENT_CONFIG = {
  development: {
    showVersion: true,
    enableAnalytics: false,
    logLevel: 'debug'
  },
  staging: {
    showVersion: true,
    enableAnalytics: true,
    logLevel: 'info'
  },
  production: {
    showVersion: false,
    enableAnalytics: true,
    logLevel: 'warn'
  }
} as const;
