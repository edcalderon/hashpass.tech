'use client';

import { useEffect, useState } from 'react';
import { ActionButton, FormField, Surface } from '@hashpass/ui/primitives';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { Text, View } from 'react-native';

export function ResetPasswordPanel() {
  const palette = uiPalette('light');
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const tokenFromLink = new URLSearchParams(window.location.hash.slice(1)).get('token');
    if (tokenFromLink !== null) setToken(tokenFromLink);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    setReady(true);
  }, []);

  async function updatePassword() {
    if (!token) {
      setMessage('This reset link is invalid or expired. Request a new one.');
      return;
    }
    if (password.length < 12 || password.length > 256) {
      setMessage('Choose a password between 12 and 256 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setMessage('The passwords do not match.');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/auth/password/reset/complete', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Password could not be updated');
      setToken(null);
      setPassword('');
      setConfirmPassword('');
      setComplete(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Password could not be updated');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, minHeight: '100%', justifyContent: 'center', alignItems: 'center', padding: uiTokens.space.lg, backgroundColor: palette.canvas }}>
      <View style={{ width: '100%', maxWidth: 480, alignSelf: 'center', gap: uiTokens.space.lg }}>
        <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: '800', letterSpacing: 1.4, paddingHorizontal: uiTokens.space.xs }}>HASHPASS</Text>
        <Surface mode="light" style={{ width: '100%', gap: uiTokens.space.lg, padding: uiTokens.space.xl, borderRadius: uiTokens.radius.card }}>
          <View style={{ gap: uiTokens.space.xs }}>
            <Text accessibilityRole="header" style={{ color: palette.text, fontSize: uiTokens.type.display, lineHeight: 48, fontWeight: '800', letterSpacing: -1 }}>
              Reset password
            </Text>
            <Text style={{ color: palette.muted, fontSize: uiTokens.type.body, lineHeight: 24 }}>
              Choose a new password for your project account.
            </Text>
          </View>

          {!ready ? <Text style={{ color: palette.muted, fontSize: uiTokens.type.body }}>Checking reset link…</Text> : null}
          {ready && complete ? (
            <View style={{ gap: uiTokens.space.md }}>
              <Text style={{ color: palette.success, fontSize: uiTokens.type.body, lineHeight: 24 }}>Your password has been updated. Sign in with your new password.</Text>
              <ActionButton label="Back to sign in" onPress={() => window.location.assign('/')} />
            </View>
          ) : null}
          {ready && !complete && token ? (
            <View style={{ gap: uiTokens.space.md }}>
              <FormField mode="light" label="New password" value={password} onChangeText={setPassword} autoCapitalize="none" autoCorrect={false} secureTextEntry maxLength={256} />
              <FormField mode="light" label="Confirm new password" value={confirmPassword} onChangeText={setConfirmPassword} autoCapitalize="none" autoCorrect={false} secureTextEntry maxLength={256} />
              <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, lineHeight: 20 }}>Use at least 12 characters. This link can be used once and expires after 30 minutes.</Text>
              <ActionButton label="Update password" loading={busy} disabled={!password || !confirmPassword} onPress={() => void updatePassword()} />
            </View>
          ) : null}
          {ready && !complete && !token ? (
            <View style={{ gap: uiTokens.space.md }}>
              <Text style={{ color: palette.danger, fontSize: uiTokens.type.body, lineHeight: 24 }}>This reset link is invalid or expired. Request a new one from the sign-in page.</Text>
              <ActionButton label="Back to sign in" variant="secondary" onPress={() => window.location.assign('/')} />
            </View>
          ) : null}
          {message ? <Text accessibilityRole="alert" style={{ color: palette.danger, fontSize: uiTokens.type.label }}>{message}</Text> : null}
        </Surface>
      </View>
    </View>
  );
}
