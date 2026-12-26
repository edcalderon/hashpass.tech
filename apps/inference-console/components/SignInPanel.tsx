'use client';

import { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import { ActionButton, Surface } from '@hashpass/ui/primitives';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { Text, View } from 'react-native';
import type {
  ConsoleUser,
  PendingSignIn,
  PanelState,
  SessionResponse,
  SignInStatusResponse,
} from './types/SignInPanel.types';

export function SignInPanel() {
  const palette = uiPalette('light');
  const [panelState, setPanelState] = useState<PanelState>('checking');
  const [user, setUser] = useState<ConsoleUser | undefined>();
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingSignIn | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetch('/api/auth/session', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Hashpass session check failed');
        return response.json() as Promise<SessionResponse>;
      })
      .then((result) => {
        if (!active) return;
        if (result.authenticated) {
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
          setMessage('Hashpass sign-in is temporarily unavailable. Try again shortly.');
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
          setMessage('This Hashpass account is not authorized. The console is restricted to its verified global administrator.');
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

  async function startSignIn() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/auth/qr/start', { method: 'POST', cache: 'no-store' });
      if (!response.ok) throw new Error('Sign-in could not start');
      const result = await response.json() as PendingSignIn;
      setPending(result);
      setPanelState('signed-out');
    } catch {
      setMessage('Hashpass sign-in could not start. Try again shortly.');
    } finally {
      setBusy(false);
    }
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

  return (
    <View style={{ flex: 1, minHeight: '100%', justifyContent: 'center', padding: uiTokens.space.lg, backgroundColor: palette.canvas }}>
      <Surface mode="light" style={{ width: '100%', maxWidth: 560, alignSelf: 'center', padding: uiTokens.space.xl, gap: uiTokens.space.lg, borderRadius: uiTokens.radius.card }}>
        <View style={{ gap: uiTokens.space.sm }}>
          <Text style={{ color: palette.accent, fontSize: uiTokens.type.label, fontWeight: '700', letterSpacing: 1.2 }}>HASHPASS</Text>
          <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.heading, lineHeight: 40, fontWeight: '800' }}>Inference Console</Text>
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>
            Sign in with Hashpass to manage internal inference providers. Access is limited to the verified global administrator.
          </Text>
        </View>

        {panelState === 'checking' ? (
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>Checking your Hashpass session…</Text>
        ) : null}

        {panelState === 'signed-in' && user ? (
          <View style={{ gap: uiTokens.space.md }}>
            <View style={{ gap: uiTokens.space.xs }}>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>SIGNED IN</Text>
              <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{user.email ?? 'Hashpass account'}</Text>
              {user.globalAdmin ? <Text style={{ color: palette.success, fontSize: uiTokens.type.label }}>Global administrator</Text> : null}
            </View>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>
              Your Hashpass identity is verified and this internal administration console is available to you.
            </Text>
            <ActionButton label="Sign out" variant="secondary" loading={busy} onPress={signOut} />
          </View>
        ) : null}

        {panelState === 'signed-out' ? (
          <View style={{ gap: uiTokens.space.md }}>
            {pending ? (
              <View style={{ alignItems: 'center', gap: uiTokens.space.md, padding: uiTokens.space.lg, backgroundColor: palette.raised, borderColor: palette.border, borderWidth: 1, borderRadius: uiTokens.radius.media }}>
                <QRCode value={pending.qrUrl} size={220} bgColor={palette.raised} fgColor={palette.text} />
                <View style={{ alignItems: 'center', gap: uiTokens.space.xs }}>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '700' }}>{pending.relyingParty.displayName}</Text>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>{pending.relyingParty.origin}</Text>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, textAlign: 'center' }}>
                    Scan this code with the Hashpass app and approve the sign-in request.
                  </Text>
                </View>
              </View>
            ) : (
              <ActionButton label="Continue with Hashpass" loading={busy} onPress={startSignIn} />
            )}
            {pending ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, textAlign: 'center' }}>Waiting for approval…</Text> : null}
          </View>
        ) : null}

        {message ? <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.label }}>{message}</Text> : null}
        {panelState === 'error' ? <ActionButton label="Check again" variant="secondary" onPress={() => window.location.reload()} /> : null}
      </Surface>
    </View>
  );
}
