export type ConsoleUser = {
  id: string;
  email: string | null;
  emailVerified: boolean;
  globalAdmin: boolean;
  authMethod?: 'hashpass' | 'project';
  username?: string;
  project?: { id: string; slug: string; name: string };
};

export type PanelState = 'checking' | 'signed-out' | 'signed-in' | 'error';

export type SessionResponse =
  | { authenticated: false; error?: string }
  | { authenticated: true; user: ConsoleUser; csrfToken: string };

export type StartSignInResponse = {
  challengeId: string;
  qrUrl: string;
  expiresAt: string;
  relyingParty: { displayName: string; origin: string };
  flowCsrfToken: string;
};

export type SignInStatusResponse =
  | { status: 'pending'; expiresAt?: string; relyingParty?: { displayName: string; origin: string } }
  | { status: 'denied'; reason?: 'internal_admin_only' }
  | { status: 'expired' }
  | { status: 'authenticated'; user: ConsoleUser; csrfToken: string };

export type PendingSignIn = StartSignInResponse;
