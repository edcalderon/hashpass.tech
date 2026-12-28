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
        if (!response.ok) throw new Error('HASHPASS session check failed');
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
      setMessage('HASHPASS sign-in could not start. Try again shortly.');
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
      <View style={{ width: '100%', maxWidth: 1080, alignSelf: 'center', gap: uiTokens.space.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: uiTokens.space.md, paddingHorizontal: uiTokens.space.xs }}>
          <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '800', letterSpacing: 1.4 }}>HASHPASS</Text>
          <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, fontWeight: '700', letterSpacing: 1 }}>INFERENCE / WORKSPACE</Text>
        </View>

        <Surface
          mode="light"
          style={{
            width: '100%',
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: uiTokens.space.xxl,
            padding: uiTokens.space.xl,
            borderRadius: uiTokens.radius.card,
          }}
        >
          <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 300, gap: uiTokens.space.md }}>
            <View style={{ width: 40, height: 4, borderRadius: uiTokens.radius.pill, backgroundColor: palette.accent }} />
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, fontWeight: '700', letterSpacing: 1 }}>PROVIDER CONTROL PLANE</Text>
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.display, lineHeight: 48, fontWeight: '800', letterSpacing: -1 }}>
              Inference Console
            </Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24, maxWidth: 480 }}>
              Bring provider connections, model profiles, project access, and service health together in one workspace.
            </Text>

            <View style={{ gap: uiTokens.space.sm, marginTop: uiTokens.space.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: uiTokens.space.md, borderTopWidth: 1, borderTopColor: palette.border, paddingTop: uiTokens.space.md }}>
                <Text style={{ color: palette.accent, fontSize: uiTokens.type.caption, fontWeight: '700' }}>01</Text>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Provider connections</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: uiTokens.space.md, borderTopWidth: 1, borderTopColor: palette.border, paddingTop: uiTokens.space.md }}>
                <Text style={{ color: palette.accent, fontSize: uiTokens.type.caption, fontWeight: '700' }}>02</Text>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Model profiles</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: uiTokens.space.md, borderTopWidth: 1, borderTopColor: palette.border, paddingTop: uiTokens.space.md }}>
                <Text style={{ color: palette.accent, fontSize: uiTokens.type.caption, fontWeight: '700' }}>03</Text>
                <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '600' }}>Projects and access</Text>
              </View>
            </View>
          </View>

          <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 280, maxWidth: 360, gap: uiTokens.space.lg }}>
            <View style={{ gap: uiTokens.space.xs }}>
              <Text style={{ color: palette.accent, fontSize: uiTokens.type.caption, fontWeight: '700', letterSpacing: 1 }}>SIGN IN</Text>
              <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>Continue to your workspace</Text>
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.label, lineHeight: 21 }}>Use your HASHPASS account to continue.</Text>
            </View>

            {panelState === 'checking' ? (
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>Checking your HASHPASS session…</Text>
            ) : null}

            {panelState === 'signed-in' && user ? (
              <View style={{ gap: uiTokens.space.md }}>
                <View style={{ gap: uiTokens.space.xs }}>
                  <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>SIGNED IN</Text>
                  <Text style={{ color: palette.text, fontSize: uiTokens.type.title, fontWeight: '700' }}>{user.email ?? 'HASHPASS account'}</Text>
                  {user.globalAdmin ? <Text style={{ color: palette.success, fontSize: uiTokens.type.label }}>Access verified</Text> : null}
                </View>
                <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>
                  Your HASHPASS identity is verified and your workspace is ready.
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
                        Scan with the HASHPASS app and approve the sign-in request.
                      </Text>
                    </View>
                  </View>
                ) : (
                  <ActionButton label="Continue with HASHPASS" loading={busy} onPress={startSignIn} />
                )}
                {pending ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, textAlign: 'center' }}>Waiting for approval…</Text> : null}
              </View>
            ) : null}

            {message ? <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.label }}>{message}</Text> : null}
            {panelState === 'error' ? <ActionButton label="Try again" variant="secondary" onPress={() => window.location.reload()} /> : null}
          </View>
        </Surface>
        <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, textAlign: 'right', paddingHorizontal: uiTokens.space.xs }}>
          HASHPASS · INFERENCE
        </Text>
      </View>
    </View>
  );
}
