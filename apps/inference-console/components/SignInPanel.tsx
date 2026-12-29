'use client';

import { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import { ActionButton, FormField, Surface } from '@hashpass/ui/primitives';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { Text, View } from 'react-native';
import { buildHashpassWebConnectUrl } from '@/lib/hashpass-web-login';
import type {
  ConsoleUser,
  PendingSignIn,
  PanelState,
  SessionResponse,
  SignInStatusResponse,
} from './types/SignInPanel.types';

export function SignInPanel({ projectLoginOnly = false, continueTo }: { projectLoginOnly?: boolean; continueTo?: string }) {
  const palette = uiPalette('light');
  const [panelState, setPanelState] = useState<PanelState>('checking');
  const [user, setUser] = useState<ConsoleUser | undefined>();
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingSignIn | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [projectUsername, setProjectUsername] = useState('');
  const [projectPassword, setProjectPassword] = useState('');
  const [projectBusy, setProjectBusy] = useState(false);

  function safeContinueTo(): string | null {
    const requested = continueTo ?? new URLSearchParams(window.location.search).get('continue');
    if (!requested) return null;
    try {
      const target = new URL(requested, window.location.origin);
      if (target.origin !== window.location.origin || target.pathname !== '/api/oauth/authorize') return null;
      return `${target.pathname}${target.search}`;
    } catch {
      return null;
    }
  }

  function finishProjectSignIn() {
    const target = safeContinueTo();
    window.location.assign(target ?? '/');
  }

  useEffect(() => {
    let active = true;
    void fetch('/api/auth/session', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('HASHPASS session check failed');
        return response.json() as Promise<SessionResponse>;
      })
      .then((result) => {
        if (!active) return;
        if (result.authenticated) {
          if (result.user.authMethod === 'project') {
            if (safeContinueTo()) {
              finishProjectSignIn();
              return;
            }
            setUser(result.user);
            setCsrfToken(result.csrfToken);
            setPanelState('signed-in');
            return;
          }
          if (projectLoginOnly) {
            setPanelState('signed-out');
            return;
          }
          setUser(result.user);
          setCsrfToken(result.csrfToken);
          setPanelState('signed-in');
        } else {
          setPanelState('signed-out');
        }
      })
      .catch(() => {
        if (active) {
          setPanelState('error');
          setMessage('HASHPASS sign-in is temporarily unavailable. Try again shortly.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!pending) return undefined;
    let active = true;
    let timeout: ReturnType<typeof setTimeout>;

    const poll = async () => {
      if (!active) return;
      if (Date.now() >= new Date(pending.expiresAt).getTime()) {
        setPending(null);
        setPanelState('signed-out');
        setMessage('This sign-in request expired. Start a new one.');
        return;
      }
      try {
        const response = await fetch('/api/auth/qr/status', {
          method: 'POST',
          cache: 'no-store',
          headers: { 'x-hashpass-flow-csrf': pending.flowCsrfToken },
        });
        const result = await response.json() as SignInStatusResponse;
        if (!active) return;
        if (result.status === 'denied' && result.reason === 'internal_admin_only') {
          setPending(null);
          setPanelState('signed-out');
          setMessage('This HASHPASS account does not have access to this workspace.');
          return;
        }
        if (!response.ok) throw new Error('Sign-in status could not be checked');
        if (result.status === 'authenticated') {
          setUser(result.user);
          setCsrfToken(result.csrfToken);
          setPending(null);
          setPanelState('signed-in');
          setMessage(null);
          window.location.assign('/');
          return;
        }
        if (result.status === 'denied' || result.status === 'expired') {
          setPending(null);
          setPanelState('signed-out');
          setMessage(result.status === 'denied' ? 'Sign-in was declined on your device.' : 'This sign-in request expired. Start a new one.');
          return;
        }
        timeout = setTimeout(poll, 1500);
      } catch {
        if (!active) return;
        setMessage('Checking for approval…');
        timeout = setTimeout(poll, 2500);
      }
    };

    timeout = setTimeout(poll, 1000);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [pending]);

  async function startSignIn(targetWindow?: Window) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/auth/qr/start', { method: 'POST', cache: 'no-store' });
      if (!response.ok) throw new Error('Sign-in could not start');
      const result = await response.json() as PendingSignIn;
      setPending(result);
      setPanelState('signed-out');
      if (targetWindow && !targetWindow.closed) {
        targetWindow.location.href = buildHashpassWebConnectUrl(result.challengeId, window.location.hostname);
      }
    } catch {
      targetWindow?.close();
      setMessage('HASHPASS sign-in could not start. Try again shortly.');
    } finally {
      setBusy(false);
    }
  }

  function openPlaceholderTab(): Window | null {
    const tab = window.open('', '_blank');
    if (tab) tab.opener = null;
    return tab;
  }

  function continueInBrowser() {
    const tab = openPlaceholderTab();
    if (!tab) {
      setMessage('Allow pop-ups to continue in your browser, or use the QR code.');
      return;
    }
    if (pending) {
      tab.location.href = buildHashpassWebConnectUrl(pending.challengeId, window.location.hostname);
      return;
    }
    void startSignIn(tab);
  }

  async function signOut() {
    if (!csrfToken) return;
    setBusy(true);
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'x-hashpass-csrf': csrfToken },
      });
      if (!response.ok) throw new Error('Sign-out failed');
      setUser(undefined);
      setCsrfToken(null);
      setPending(null);
      setPanelState('signed-out');
      setMessage(null);
    } catch {
      setMessage('Sign-out could not be completed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function signInWithProjectAccount() {
    setProjectBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/auth/password/login', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username: projectUsername, password: projectPassword }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(result.error ?? 'Project sign-in failed');
      }
      setProjectPassword('');
      finishProjectSignIn();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project sign-in failed');
    } finally {
      setProjectBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, minHeight: '100%', justifyContent: 'center', alignItems: 'center', padding: uiTokens.space.lg, backgroundColor: palette.canvas }}>
      <View style={{ width: '100%', maxWidth: 480, alignSelf: 'center', gap: uiTokens.space.lg }}>
        <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '800', letterSpacing: 1.4, paddingHorizontal: uiTokens.space.xs }}>HASHPASS</Text>
        <Surface
          mode="light"
          style={{
            width: '100%',
            gap: uiTokens.space.lg,
            padding: uiTokens.space.xl,
            borderRadius: uiTokens.radius.card,
          }}
        >
          <View style={{ gap: uiTokens.space.xs }}>
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.display, lineHeight: 48, fontWeight: '800', letterSpacing: -1 }}>
              Sign in
            </Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>
              {projectLoginOnly ? 'Sign in with your project account to authorize this MCP client.' : 'Continue with your HASHPASS account or use a project account.'}
            </Text>
          </View>

          {panelState === 'checking' ? (
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>Checking your HASHPASS session…</Text>
          ) : null}

          {panelState === 'signed-in' && user && !projectLoginOnly ? (
            <View style={{ gap: uiTokens.space.md }}>
              <View style={{ gap: uiTokens.space.xs }}>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>SIGNED IN</Text>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{user.email ?? 'HASHPASS account'}</Text>
                {user.globalAdmin ? <Text style={{ color: palette.success, fontSize: uiTokens.type.label }}>Access verified</Text> : null}
              </View>
              <ActionButton label="Sign out" variant="secondary" loading={busy} onPress={signOut} />
            </View>
          ) : null}

          {panelState === 'signed-out' && !projectLoginOnly ? (
            <View style={{ gap: uiTokens.space.md }}>
              {pending ? (
                <View style={{ gap: uiTokens.space.md }}>
                  <View style={{ alignItems: 'center', gap: uiTokens.space.md, padding: uiTokens.space.lg, backgroundColor: palette.raised, borderColor: palette.border, borderWidth: 1, borderRadius: uiTokens.radius.media }}>
                    <QRCode value={pending.qrUrl} size={220} bgColor={palette.raised} fgColor={palette.text} />
                    <View style={{ alignItems: 'center', gap: uiTokens.space.xs }}>
                      <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '700' }}>{pending.relyingParty.displayName}</Text>
                      <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>{pending.relyingParty.origin}</Text>
                      <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, textAlign: 'center' }}>
                        Scan with the HASHPASS app and approve the sign-in request.
                      </Text>
                    </View>
                  </View>
                  <ActionButton label="Continue in browser" variant="secondary" loading={busy} onPress={continueInBrowser} />
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, textAlign: 'center' }}>Waiting for approval…</Text>
                </View>
              ) : (
                <View style={{ gap: uiTokens.space.sm }}>
                  <ActionButton label="Sign in with QR" loading={busy} onPress={() => void startSignIn()} />
                  <ActionButton label="Continue in browser" variant="secondary" loading={busy} onPress={continueInBrowser} />
                </View>
              )}
            </View>
          ) : null}

          {panelState === 'signed-out' || panelState === 'signed-in' ? (
            <View style={{ gap: uiTokens.space.md, borderTopColor: palette.border, borderTopWidth: 1, paddingTop: uiTokens.space.lg }}>
              <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Project account</Text>
              <FormField mode="light" label="Username" value={projectUsername} onChangeText={setProjectUsername} autoCapitalize="none" autoCorrect={false} placeholder="project-manager" maxLength={64} />
              <FormField mode="light" label="Password" value={projectPassword} onChangeText={setProjectPassword} autoCapitalize="none" autoCorrect={false} secureTextEntry placeholder="Project account password" maxLength={256} />
              <ActionButton label="Sign in with project account" loading={projectBusy} disabled={!projectUsername.trim() || !projectPassword} onPress={() => void signInWithProjectAccount()} />
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, lineHeight: 20 }}>Project accounts can manage keys only inside their assigned inference project.</Text>
            </View>
          ) : null}

          {message ? <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.label }}>{message}</Text> : null}
          {panelState === 'error' ? <ActionButton label="Try again" variant="secondary" onPress={() => window.location.reload()} /> : null}
        </Surface>
      </View>
    </View>
  );
}
