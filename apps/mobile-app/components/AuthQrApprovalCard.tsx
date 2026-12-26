import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Image, ScrollView } from 'react-native';
import { Ionicons } from '../lib/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { HashpassError } from '@hashpass-tech/sdk';
import type { AuthQrLoginRequest } from '../types/auth-qr';
import { uiTokens } from '@hashpass/ui/tokens';
import { hashpassSdk } from '../lib/hashpass-sdk';
import { getAuthQrLoginRequest } from '../lib/auth-qr-metadata';
import { supabase } from '../lib/supabase';
import { getHashpassFullLogo } from '../lib/hashpass-logo';
import { useTranslation } from '../i18n/i18n';
import {
  createAuthQrApprovalActor,
  type AuthQrApprovalMachineSnapshot,
  type SessionStatus,
} from '../hooks/auth-qr-approval-machine';

// A freshly-opened tab/screen's Supabase client needs to rehydrate its
// session from persisted storage before getAccessToken() (hashpass-sdk.ts's
// supabase.auth.getSession()) is guaranteed to return a token that's
// actually still valid -- a real 401 from respondToLogin() here was
// confirmed live (approve/deny both use this same path) landing the machine
// in its 'signedOut' state ("Sign in required") even though the visitor had
// just been looking at the Approve/Deny screen, which only renders once
// sessionStatus is already 'ready'. Force one explicit refreshSession() and
// retry exactly once before letting a 401 fall through to the machine's own
// isUnauthorized handling -- a genuinely signed-out visitor still ends up
// there, just after this one extra chance.
async function respondToLoginWithRefresh(
  id: string,
  decision: 'approve' | 'deny'
): Promise<{ status: 'approved' | 'denied' }> {
  try {
    return await hashpassSdk().authQr.respondToLogin(id, decision);
  } catch (error) {
    const isUnauthorized = error instanceof HashpassError && error.code === 'unauthorized';
    if (!isUnauthorized) throw error;

    const { data } = await supabase.auth.refreshSession();
    if (!data.session) throw error;

    return hashpassSdk().authQr.respondToLogin(id, decision);
  }
}

// Web's CookieConsentBanner (components/CookieConsentBanner.tsx) is
// position:fixed, docked to the bottom of the viewport with zIndex 9998 --
// on a short viewport, a plain vertically-centered View can place this
// card's primary button right where that banner intercepts taps, making it
// look unresponsive. Scrollable + extra bottom padding keeps the button
// reachable either way: still visually centered when it fits, scrollable
// past the banner when it doesn't.
function CardScroll({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

interface AuthQrApprovalCardProps {
  challengeId: string | undefined;
  // Whether the app's own session is ready to actually call respondToLogin()
  // with. 'checking' covers both auth loading AND the async Better
  // Auth -> Supabase bridge session landing (see USER_REGISTRY.md) --
  // callers should pass 'checking' until they have a real bridged session,
  // not just isLoggedIn, since respondToLogin() needs the latter.
  sessionStatus: SessionStatus;
  onApproved: () => void;
  onDenied: () => void;
  onCancel: () => void;
  // Used both for the upfront sessionStatus === 'signed_out' state and as a
  // fallback if respondToLogin() itself still 401s (a session can expire
  // between the upfront check and the tap).
  onSignInRequired: () => void;
  invalidTitle?: string;
  invalidSubtitle?: string;
  invalidActionLabel?: string;
  onInvalidAction: () => void;
  // "Done" reads fine for the scan flow (you're just closing a screen
  // in-app), but the connect flow was opened from a specific browser tab on
  // another site -- telling the user where "Done" actually sends them back
  // to matters there. Defaults to the scan flow's plain "Done".
  doneLabel?: string;
}

// Shared by every place a HASHPASS Auth login gets approved under the app's
// own session: scanning the QR (app/(shared)/dashboard/auth-qr-approve.tsx)
// and opening the connect link directly from a desktop browser
// (app/auth/connect/index.tsx). Both just need a challengeId, their current
// session status, and a place to send the user once the decision is made --
// everything else (the session gate, calling respondToLogin, the result UI)
// runs through hooks/auth-qr-approval-machine.ts so neither screen can
// drift out of sync with the other on auth handling.
export function AuthQrApprovalCard({
  challengeId,
  sessionStatus,
  onApproved,
  onDenied,
  onCancel,
  onSignInRequired,
  invalidTitle,
  invalidSubtitle,
  invalidActionLabel,
  onInvalidAction,
  doneLabel,
}: AuthQrApprovalCardProps) {
  const { colors, isDark } = useTheme();
  const styles = getStyles(isDark, colors);
  const { t } = useTranslation('auth.qrApproval');

  const resolvedInvalidTitle = invalidTitle ?? t('invalidTitle', 'Invalid QR code');
  const resolvedInvalidSubtitle = invalidSubtitle ?? t('invalidSubtitle', "This doesn't look like a HASHPASS Auth login code.");
  const resolvedInvalidActionLabel = invalidActionLabel ?? t('close', 'Close');
  const resolvedDoneLabel = doneLabel ?? t('done', 'Done');
  const [requestIdentity, setRequestIdentity] = useState<AuthQrLoginRequest | null>(null);
  const [requestIdentityState, setRequestIdentityState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    if (!challengeId) {
      setRequestIdentity(null);
      setRequestIdentityState('error');
      return;
    }

    const controller = new AbortController();
    setRequestIdentity(null);
    setRequestIdentityState('loading');
    void getAuthQrLoginRequest(challengeId, controller.signal)
      .then((identity) => {
        if (controller.signal.aborted) return;
        setRequestIdentity(identity);
        setRequestIdentityState('ready');
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setRequestIdentityState('error');
      });

    return () => controller.abort();
  }, [challengeId]);

  const actorRef = useRef(
    createAuthQrApprovalActor({
      challengeId,
      respondToLogin: respondToLoginWithRefresh,
      onApproved,
      onDenied,
      onCancel,
      onSignInRequired,
      onInvalidAction,
    })
  );
  const [snapshot, setSnapshot] = useState<AuthQrApprovalMachineSnapshot>(
    actorRef.current.getSnapshot()
  );

  useEffect(() => {
    const actor = actorRef.current;
    const subscription = actor.subscribe(setSnapshot);
    actor.start();
    actor.send({ type: 'SESSION_STATUS', status: sessionStatus });

    // A single 1s interval both advances the visible countdown and, once it
    // reaches zero, is what actually fires onSignInRequired -- the machine's
    // 'signedOut' state only reacts to TICK while it's the active state, so
    // this is harmless to send unconditionally in every other state.
    const interval = setInterval(() => actor.send({ type: 'TICK' }), 1000);

    return () => {
      subscription.unsubscribe();
      clearInterval(interval);
      actor.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    actorRef.current.send({ type: 'SESSION_STATUS', status: sessionStatus });
  }, [sessionStatus]);

  const logo = <Image source={getHashpassFullLogo(isDark)} style={styles.logo} resizeMode="contain" />;

  if (snapshot.matches('checkingSession')) {
    return (
      <CardScroll>
        <View style={styles.container}>
          {logo}
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
          <Text style={[styles.subtitle, { marginTop: 16 }]}>{t('waitingForSession', 'Waiting for session…')}</Text>
        </View>
      </CardScroll>
    );
  }

  if (snapshot.matches('signedOut')) {
    return (
      <CardScroll>
        <View style={styles.container}>
          {logo}
          <Ionicons name="lock-closed-outline" size={40} color={colors.primary} style={{ marginTop: 16 }} />
          <Text style={styles.title}>{t('signInRequiredTitle', 'Sign in required')}</Text>
          <Text style={styles.subtitle}>
            {t('signInRequiredSubtitle', 'You need to sign in to your HASHPASS account first. Sign in, then come back and try again.')}
          </Text>
          <Text style={styles.countdown}>
            {t('redirectingCountdown', 'Redirecting to sign in in {seconds}…', { seconds: snapshot.context.secondsLeft })}
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => actorRef.current.send({ type: 'SIGN_IN_NOW' })}
          >
            <Text style={styles.primaryButtonText}>{t('signInNow', 'Sign in now')}</Text>
          </TouchableOpacity>
        </View>
      </CardScroll>
    );
  }

  if (snapshot.matches('invalidChallenge')) {
    return (
      <CardScroll>
        <View style={styles.container}>
          {logo}
          <Ionicons name="alert-circle-outline" size={40} color={colors.error.main} style={{ marginTop: 16 }} />
          <Text style={styles.title}>{resolvedInvalidTitle}</Text>
          <Text style={styles.subtitle}>{resolvedInvalidSubtitle}</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => actorRef.current.send({ type: 'INVALID_ACTION' })}
          >
            <Text style={styles.primaryButtonText}>{resolvedInvalidActionLabel}</Text>
          </TouchableOpacity>
        </View>
      </CardScroll>
    );
  }

  if (requestIdentityState !== 'ready' || !requestIdentity) {
    return (
      <CardScroll>
        <View style={styles.container}>
          {logo}
          {requestIdentityState === 'loading' ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
          ) : (
            <Ionicons name="alert-circle-outline" size={40} color={colors.error.main} style={{ marginTop: 16 }} />
          )}
          <Text style={styles.title}>
            {requestIdentityState === 'loading'
              ? t('checkingRequestTitle', 'Checking sign-in request')
              : t('untrustedRequestTitle', 'Unable to verify this sign-in request')}
          </Text>
          <Text style={styles.subtitle}>
            {requestIdentityState === 'loading'
              ? t('checkingRequestSubtitle', 'Loading the registered app identity…')
              : t('untrustedRequestSubtitle', 'Close this screen and try again. Do not approve a request whose app identity cannot be verified.')}
          </Text>
          {requestIdentityState === 'error' && (
            <TouchableOpacity style={styles.primaryButton} onPress={onInvalidAction}>
              <Text style={styles.primaryButtonText}>{resolvedInvalidActionLabel}</Text>
            </TouchableOpacity>
          )}
        </View>
      </CardScroll>
    );
  }

  if (snapshot.matches('approved') || snapshot.matches('denied')) {
    const approved = snapshot.matches('approved');
    return (
      <CardScroll>
        <View style={styles.container}>
          {logo}
          <Ionicons
            name={approved ? 'checkmark-circle' : 'close-circle'}
            size={52}
            color={approved ? colors.success.main : colors.error.main}
            style={{ marginTop: 16 }}
          />
          <Text style={styles.title}>
            {approved ? t('loginApprovedTitle', 'Login approved') : t('loginDeniedTitle', 'Login denied')}
          </Text>
          <Text style={styles.subtitle}>
            {approved
              ? t('loginApprovedSubtitle', 'You can go back to your browser to finish signing in.')
              : t('loginDeniedSubtitle', "We told the browser this login wasn't you.")}
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => actorRef.current.send({ type: 'DONE' })}
          >
            <Text style={styles.primaryButtonText}>{resolvedDoneLabel}</Text>
          </TouchableOpacity>
        </View>
      </CardScroll>
    );
  }

  // idle | submitting | error
  return (
    <CardScroll>
      <View style={styles.container}>
        {logo}
        <Text style={styles.title}>{t('signInTitle', 'Sign in with HASHPASS Auth')}</Text>
        <Text style={styles.subtitle}>
          {t('signInSubtitle', 'Someone is trying to sign in using your HASHPASS account. If this is you, approve it below.')}
        </Text>

        <View style={{ width: '100%', marginTop: uiTokens.space.md, alignItems: 'center', gap: uiTokens.space.xs }}>
          <Text style={styles.title}>{requestIdentity.displayName}</Text>
          <Text style={styles.subtitle}>{requestIdentity.origin}</Text>
          <Text style={styles.subtitle}>{requestIdentity.approvalText}</Text>
        </View>

        {snapshot.matches('error') && snapshot.context.errorMessage && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{snapshot.context.errorMessage}</Text>
          </View>
        )}

        {snapshot.matches('submitting') ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />
        ) : (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => actorRef.current.send({ type: snapshot.matches('error') ? 'RETRY' : 'APPROVE' })}
            >
              <Text style={styles.primaryButtonText}>
                {snapshot.matches('error') ? t('tryAgain', 'Try again') : t('approve', 'Approve')}
              </Text>
            </TouchableOpacity>
            {!snapshot.matches('error') && (
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => actorRef.current.send({ type: 'DENY' })}
              >
                <Text style={styles.secondaryButtonText}>{t('deny', 'Deny')}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <TouchableOpacity
          onPress={() => actorRef.current.send({ type: 'CANCEL' })}
          style={styles.cancelLink}
        >
          <Text style={styles.cancelLinkText}>{t('cancel', 'Cancel')}</Text>
        </TouchableOpacity>
      </View>
    </CardScroll>
  );
}

const getStyles = (isDark: boolean, colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      // Extra bottom room so the primary button clears web's fixed,
      // zIndex:9998 CookieConsentBanner instead of sitting right under it.
      paddingBottom: 140,
      backgroundColor: colors.background.default,
    },
    logo: {
      width: 132,
      height: 40,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text.primary,
      marginTop: 16,
      marginBottom: 8,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 14,
      color: colors.text.secondary,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 24,
    },
    countdown: {
      fontSize: 13,
      color: colors.text.faint || colors.text.secondary,
      textAlign: 'center',
      marginTop: -12,
      marginBottom: 24,
    },
    actions: {
      width: '100%',
      gap: 12,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      width: '100%',
    },
    primaryButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
    secondaryButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.divider,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      width: '100%',
    },
    secondaryButtonText: {
      color: colors.text.primary,
      fontSize: 16,
      fontWeight: '600',
    },
    cancelLink: {
      marginTop: 20,
    },
    cancelLinkText: {
      color: colors.text.faint || colors.text.secondary,
      fontSize: 13,
    },
    errorBanner: {
      backgroundColor: 'rgba(255, 59, 48, 0.12)',
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
      width: '100%',
    },
    errorBannerText: {
      color: colors.error.main,
      fontSize: 13,
      textAlign: 'center',
    },
  });
