import React, { useCallback, useState, useEffect, useRef } from 'react';
import { View, Text, Switch, TouchableOpacity, ScrollView, StyleSheet, Alert, TextInput, Modal, Platform, Linking } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';
import { useLanguage } from '../../../providers/LanguageProvider';
import { useAnimations } from '../../../providers/AnimationProvider';
import { useDiscoveryScope } from '../../../providers/DiscoveryScopeProvider';
import { useToastHelpers } from '@contexts/ToastContext';
import { Ionicons } from '../../../lib/vector-icons';
import Svg, { Circle as SvgCircle, Path as SvgPath } from 'react-native-svg';
import { useTranslation } from '../../../i18n/i18n';
import { version } from '../../../package.json';
import { uiTokens } from '@hashpass/ui/tokens';
import { DASHBOARD_PAGE_SIDE_PADDING, useDashboardPageLayout } from '../../../hooks/useDashboardPageLayout';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { t } from '@lingui/macro';
import { useTutorialPreferences } from '../../../hooks/useTutorialPreferences';
import { useAuth } from '../../../hooks/useAuth';
import { usePin } from '../../../hooks/usePin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient, getRuntimeApiBaseUrl } from '../../../lib/api-client';
import { authenticatorStatus } from '../../../lib/authenticator-client';
import { getHashpassWebOrigin } from '../../../lib/hashpass-web-url';
import { buildEventPath } from '../../../lib/event-path';
import VersionDetailsModal from '../../../components/VersionDetailsModal';
import PinFlow from '../../../components/security/PinFlow';
import { clearNativeGoogleAccount } from '../../../lib/native-google-signin';
import { shouldUseNativeGoogleSignin } from '../../../lib/native-google-signin-config';
import { resolveGoogleOAuthClientId } from '../../../lib/auth/oauth/google-credentials';
import {
  buildCalendarFeedUrl,
  buildCalendarProviderUrl,
  type CalendarProvider,
} from '../../../lib/calendar-subscription';
import type {
  ApiClientResponse,
  PhoneEnrollmentStartResponse,
  PhoneEnrollmentVerifyResponse,
  TrustedPhonesResponse,
} from '../../../types/auth-screen.types';
import type { EmbeddedDashboardPageProps, SettingsShortcut } from '../../../types/profile-settings.types';

export default function SettingsScreen({ embedded = false, onBack, initialSettingsShortcut }: EmbeddedDashboardPageProps) {
  const [notifications, setNotifications] = useState(true);
  const [biometricAuth, setBiometricAuth] = useState(false);
  const [dataUsage, setDataUsage] = useState(false);
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [partnerPromotions, setPartnerPromotions] = useState(false);
  const [marketingEmailsLoading, setMarketingEmailsLoading] = useState(true);
  const [marketingEmailsSaving, setMarketingEmailsSaving] = useState(false);
  const [marketingEmailsLoadFailed, setMarketingEmailsLoadFailed] = useState(false);
  const [marketingEmailsRefresh, setMarketingEmailsRefresh] = useState(0);
  const { isDark, toggleTheme, colors } = useTheme();
  const { locale, setLocale } = useLanguage();
  const { animationsEnabled, setAnimationsEnabled } = useAnimations();
  const { showAllTenants, setShowAllTenants, isEditable: showAllTenantsEditable } = useDiscoveryScope();
  const { topInset, bottomInset, column } = useDashboardPageLayout();
  const { showSuccess, showInfo, showError } = useToastHelpers();
  const { t: tProfile } = useTranslation('profile');
  const { t: tSettings } = useTranslation('settings');
  const router = useRouter();
  const { resetTutorial, resetAllTutorials, mainTutorialCompleted, networkingTutorialCompleted } = useTutorialPreferences();
  const { user, dbUserId, signOut } = useAuth();
  const securityPin = usePin(dbUserId ?? null);
  const [authenticatorEnabled, setAuthenticatorEnabled] = useState(false);
  const [authenticatorStatusLoading, setAuthenticatorStatusLoading] = useState(true);
  const [authenticatorStatusUnavailable, setAuthenticatorStatusUnavailable] = useState(false);
  const [showAuthenticatorSetup, setShowAuthenticatorSetup] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [showDisclaimerModal, setShowDisclaimerModal] = useState(false);
  const handledInitialShortcut = useRef<SettingsShortcut | null>(null);
  const settingsScrollRef = useRef<ScrollView>(null);
  const securitySettingsOffset = useRef(0);
  // Explicit understanding gate on top of the existing OTP-based deletion
  // flow: a destructive, irreversible action should require more than one
  // tap to confirm. Both must be satisfied before "I Understand, Continue"
  // is enabled -- the checkbox alone is too easy to click through without
  // reading, and the typed word alone doesn't confirm they read the actual
  // bullet points above it.
  const [deleteUnderstoodChecked, setDeleteUnderstoodChecked] = useState(false);
  const [deleteConfirmationInput, setDeleteConfirmationInput] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [showTrustedPhoneModal, setShowTrustedPhoneModal] = useState(false);
  const [trustedPhone, setTrustedPhone] = useState('');
  const [trustedPhoneCode, setTrustedPhoneCode] = useState('');
  const [trustedPhoneChallengeId, setTrustedPhoneChallengeId] = useState<string | null>(null);
  const [trustedPhoneBusy, setTrustedPhoneBusy] = useState(false);
  const [trustedPhoneLast4s, setTrustedPhoneLast4s] = useState<string[]>([]);
  const otpInputRef = useRef<TextInput>(null);
  const styles = getStyles(isDark, colors);

  const refreshAuthenticatorStatus = useCallback(async () => {
    if (!dbUserId) {
      setAuthenticatorStatusLoading(false);
      setAuthenticatorStatusUnavailable(true);
      return;
    }
    setAuthenticatorStatusLoading(true);
    setAuthenticatorStatusUnavailable(false);
    try {
      const status = await authenticatorStatus();
      setAuthenticatorEnabled(status.enabled);
    } catch {
      setAuthenticatorStatusUnavailable(true);
    } finally {
      setAuthenticatorStatusLoading(false);
    }
  }, [dbUserId]);

  useEffect(() => {
    void refreshAuthenticatorStatus();
  }, [refreshAuthenticatorStatus]);

  const closeAuthenticatorSetup = useCallback(() => {
    securityPin.lock('wallet:unlock');
    setShowAuthenticatorSetup(false);
    void refreshAuthenticatorStatus();
  }, [refreshAuthenticatorStatus, securityPin]);

  const openAuthenticatorSetup = () => {
    if (authenticatorStatusUnavailable) {
      void refreshAuthenticatorStatus();
      return;
    }
    securityPin.clearProblem();
    setShowAuthenticatorSetup(true);
  };

  useEffect(() => {
    if (!embedded || !initialSettingsShortcut || handledInitialShortcut.current === initialSettingsShortcut) return;

    if (initialSettingsShortcut === 'authenticator') {
      if (authenticatorStatusLoading) return;
      handledInitialShortcut.current = initialSettingsShortcut;
      if (!authenticatorStatusUnavailable && !authenticatorEnabled) {
        openAuthenticatorSetup();
      } else {
        setTimeout(() => {
          settingsScrollRef.current?.scrollTo({ y: securitySettingsOffset.current, animated: true });
        }, 0);
      }
      return;
    }

    handledInitialShortcut.current = initialSettingsShortcut;
    if (initialSettingsShortcut === 'delete-account') {
      setOtpCode('');
      setOtpSent(false);
      setDeleteUnderstoodChecked(false);
      setDeleteConfirmationInput('');
      setShowDisclaimerModal(true);
    } else if (initialSettingsShortcut === 'about') {
      setShowVersionModal(true);
    }
  }, [
    embedded,
    initialSettingsShortcut,
    authenticatorStatusLoading,
    authenticatorStatusUnavailable,
    authenticatorEnabled,
    openAuthenticatorSetup,
  ]);
  
  // Focus the OTP input when it becomes visible
  useEffect(() => {
    if (otpSent && showDeleteConfirm && otpInputRef.current) {
      // Small delay to ensure modal is fully rendered
      const timer = setTimeout(() => {
        otpInputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [otpSent, showDeleteConfirm]);

  useEffect(() => {
    let cancelled = false;

    void (apiClient.get('/auth/phone', { skipEventSegment: true, retries: 0 }) as Promise<
      ApiClientResponse<TrustedPhonesResponse>
    >)
      .then((response) => {
        if (cancelled || !response.success || !response.data?.success) return;
        setTrustedPhoneLast4s(
          (response.data.data?.phones || [])
            .map((phone) => phone.last4)
            .filter((last4): last4 is string => Boolean(last4)),
        );
      })
      .catch(() => {
        // A phone is an optional authenticator; avoid surfacing an unrelated
        // settings error if the status check is temporarily unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    let cancelled = false;
    setMarketingEmails(false);
    setPartnerPromotions(false);
    setMarketingEmailsLoading(true);
    setMarketingEmailsLoadFailed(false);

    if (!user?.id) {
      setMarketingEmailsLoading(false);
      setMarketingEmailsLoadFailed(true);
      return () => {
        cancelled = true;
      };
    }

    void (apiClient.get('/marketing/preferences', {
      skipEventSegment: true,
      retries: 0,
    }) as Promise<ApiClientResponse<{
      success?: boolean;
      subscribed?: boolean;
      partnerSubscribed?: boolean;
    }>>)
      .then((response) => {
        if (cancelled) return;
        if (
          !response.success ||
          response.data?.success !== true ||
          typeof response.data.subscribed !== 'boolean' ||
          typeof response.data.partnerSubscribed !== 'boolean'
        ) {
          setMarketingEmailsLoadFailed(true);
          return;
        }
        setMarketingEmails(response.data.subscribed);
        setPartnerPromotions(response.data.partnerSubscribed);
      })
      .catch((error) => {
        if (cancelled) return;
        console.warn('[settings] Could not load email preferences:', error);
        setMarketingEmailsLoadFailed(true);
      })
      .finally(() => {
        if (!cancelled) setMarketingEmailsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id, marketingEmailsRefresh]);

  const handleMarketingPreferenceToggle = async (
    preference: 'hashpass_updates' | 'partner_promotions',
    enabled: boolean,
  ) => {
    if (!user?.id || marketingEmailsLoading || marketingEmailsSaving || marketingEmailsLoadFailed) return;

    setMarketingEmailsSaving(true);
    try {
      const requestId = `settings-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const response = (await apiClient.post(
        '/marketing/preferences',
        { preference, subscribed: enabled, requestId },
        { skipEventSegment: true, retries: 0 },
      )) as ApiClientResponse<{
        success?: boolean;
        subscribed?: boolean;
        partnerSubscribed?: boolean;
      }>;

      const expectedHashpass = preference === 'hashpass_updates' ? enabled : marketingEmails;
      const expectedPartners = preference === 'partner_promotions' ? enabled : partnerPromotions;
      if (
        !response.success ||
        response.data?.success !== true ||
        response.data.subscribed !== expectedHashpass ||
        response.data.partnerSubscribed !== expectedPartners
      ) {
        throw new Error(response.success ? 'Preference update could not be confirmed' : response.error);
      }

      setMarketingEmails(response.data.subscribed);
      setPartnerPromotions(response.data.partnerSubscribed);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      const isPartnerPreference = preference === 'partner_promotions';
      if (enabled) {
        showSuccess(
          tSettings('marketingEmailsSavedTitle', 'Email preference saved'),
          isPartnerPreference
            ? tSettings('partnerPromotionsEnabledMessage', 'Partner offers are on.')
            : tSettings('marketingEmailsEnabledMessage', 'HASHPASS email updates are on.'),
        );
      } else {
        showInfo(
          tSettings('marketingEmailsSavedTitle', 'Email preference saved'),
          isPartnerPreference
            ? tSettings('partnerPromotionsDisabledMessage', 'Partner offers are off.')
            : tSettings('marketingEmailsDisabledMessage', 'HASHPASS email updates are off.'),
        );
      }
    } catch (error) {
      console.warn('[settings] Could not save email preferences:', error);
      showError(
        tSettings('marketingEmailsSaveFailedTitle', 'Could not save email preference'),
        tSettings('marketingEmailsSaveFailedBody', 'Please check your connection and try again.'),
      );
    } finally {
      setMarketingEmailsSaving(false);
    }
  };
  
  const handleAnimationsToggle = async (enabled: boolean) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await setAnimationsEnabled(enabled);
      if (enabled) {
        showSuccess('Animations Enabled', 'Smooth transitions and animations are now active');
      } else {
        showInfo('Animations Disabled', 'Transitions are now disabled for better performance');
      }
    } catch (error) {
      console.error('Failed to toggle animations:', error);
    }
  };

  const handleShowAllTenantsToggle = async (enabled: boolean) => {
    if (!showAllTenantsEditable) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await setShowAllTenants(enabled);
      if (enabled) {
        showSuccess(
          tSettings('showAllTenantsEnabledTitle', 'Showing all HASHPASS events'),
          tSettings(
            'showAllTenantsEnabledBody',
            'Events and passes from every HASHPASS tenant are now visible here.',
          ),
        );
      } else {
        showInfo(
          tSettings('showAllTenantsDisabledTitle', 'Showing this event only'),
          tSettings(
            'showAllTenantsDisabledBody',
            'Only this event’s own passes and events are shown.',
          ),
        );
      }
    } catch (error) {
      console.error('Failed to toggle discovery scope:', error);
    }
  };


  // All available languages (all translations are available in the system)
  const allAvailableLocales = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'es', name: 'Spanish', nativeName: 'Español' },
    { code: 'ko', name: 'Korean', nativeName: '한국어' },
    { code: 'fr', name: 'French', nativeName: 'Français' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
    { code: 'de', name: 'German', nativeName: 'Deutsch' },
    { code: 'et', name: 'Estonian', nativeName: 'Eesti' },
  ];

  const mainLocales = ['en', 'es', 'ko', 'fr', 'pt', 'de', 'et'];

  const handleLanguageChange = async () => {
    // Cycle through every supported language in the dashboard UI.
    const currentIndex = mainLocales.indexOf(locale);
    const nextIndex = (currentIndex + 1) % mainLocales.length;
    await setLocale(mainLocales[nextIndex]);
  };

  const closeTrustedPhoneModal = (force = false) => {
    if (trustedPhoneBusy && !force) return;
    setShowTrustedPhoneModal(false);
    setTrustedPhone('');
    setTrustedPhoneCode('');
    setTrustedPhoneChallengeId(null);
  };

  const startTrustedPhoneEnrollment = async () => {
    if (trustedPhoneLast4s.length >= 2) {
      showInfo(
        tSettings('trustedPhoneLimitTitle', 'Two trusted phones already saved'),
        tSettings('trustedPhoneLimitBody', 'Use either saved number to sign in by SMS.'),
      );
      return;
    }

    const phone = trustedPhone.trim();
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      showError(
        tSettings('trustedPhoneInvalidTitle', 'Enter a valid phone number'),
        tSettings('trustedPhoneInvalidBody', 'Use international format, for example +14155552671.'),
      );
      return;
    }

    setTrustedPhoneBusy(true);
    try {
      const response = (await apiClient.post(
        '/auth/phone',
        { action: 'enroll-start', phone },
        { skipEventSegment: true, retries: 0 },
      )) as ApiClientResponse<PhoneEnrollmentStartResponse>;
      const challengeId = response.success ? response.data?.data?.challengeId : undefined;
      if (!response.success || !response.data?.success || !challengeId) {
        throw new Error(response.success ? response.data?.error : response.error);
      }
      setTrustedPhoneChallengeId(challengeId);
      showInfo(
        tSettings('trustedPhoneCodeSentTitle', 'Code sent'),
        tSettings('trustedPhoneCodeSentBody', 'Enter the six-digit code sent to your phone.'),
      );
    } catch (error) {
      showError(
        tSettings('trustedPhoneEnrollmentFailedTitle', 'Could not send a code'),
        error instanceof Error && error.message
          ? error.message
          : tSettings('trustedPhoneEnrollmentFailedBody', 'Please try again shortly.'),
      );
    } finally {
      setTrustedPhoneBusy(false);
    }
  };

  const verifyTrustedPhoneEnrollment = async () => {
    if (!trustedPhoneChallengeId || !/^\d{6}$/.test(trustedPhoneCode)) return;

    setTrustedPhoneBusy(true);
    try {
      const response = (await apiClient.post(
        '/auth/phone',
        {
          action: 'enroll-verify',
          challengeId: trustedPhoneChallengeId,
          code: trustedPhoneCode,
        },
        { skipEventSegment: true, retries: 0 },
      )) as ApiClientResponse<PhoneEnrollmentVerifyResponse>;
      if (!response.success || !response.data?.success) {
        throw new Error(response.success ? response.data?.error : response.error);
      }
      const last4 = response.data.data?.last4 || trustedPhone.slice(-4);
      setTrustedPhoneLast4s((current) =>
        current.includes(last4) ? current : [...current, last4].slice(0, 2),
      );
      closeTrustedPhoneModal(true);
      showSuccess(
        tSettings('trustedPhoneVerifiedTitle', 'Trusted phone verified'),
        tSettings('trustedPhoneVerifiedBody', 'You can now use this number for SMS sign-in.'),
      );
    } catch (error) {
      showError(
        tSettings('trustedPhoneVerificationFailedTitle', 'Could not verify the code'),
        error instanceof Error && error.message
          ? error.message
          : tSettings('trustedPhoneVerificationFailedBody', 'Request a new code and try again.'),
      );
    } finally {
      setTrustedPhoneBusy(false);
    }
  };

  const getLanguageName = (locale: string) => {
    const lang = allAvailableLocales.find(l => l.code === locale);
    return lang ? lang.nativeName : 'English';
  };

  const isNativeGoogleSigninActive = shouldUseNativeGoogleSignin(resolveGoogleOAuthClientId());

  const clearGoogleAccount = async () => {
    if (!isNativeGoogleSigninActive) return;
    await clearNativeGoogleAccount();
  };

  const connectCalendar = async (provider: CalendarProvider) => {
    const feedUrl = buildCalendarFeedUrl(getRuntimeApiBaseUrl());
    const providerUrl = buildCalendarProviderUrl(provider, feedUrl);

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Linking.openURL(providerUrl);

      if (provider === 'notion') {
        showInfo(
          tSettings('calendarConnections.notionHelpTitle', 'Finish in Notion Calendar'),
          tSettings(
            'calendarConnections.notionHelpBody',
            'Notion Calendar cannot subscribe to a calendar URL directly. Add HASHPASS to Google Calendar first, then connect that Google account in Notion Calendar.',
          ),
        );
      }
    } catch (error) {
      console.error(`Failed to open ${provider} calendar:`, error);
      showError(
        tSettings('calendarConnections.openFailedTitle', 'Calendar could not open'),
        tSettings(
          'calendarConnections.openFailedBody',
          'Install the calendar app or try again from a supported browser.',
        ),
      );
    }
  };

  const handleClearCache = async () => {
    try {
      setClearingCache(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Get all keys from AsyncStorage
      const allKeys = await AsyncStorage.getAllKeys();
      
      // Keep essential keys (auth, theme, language)
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
      const supabaseProjectId = supabaseUrl.split('//')[1]?.split('.')[0] || 'supabase';
      
      const essentialKeys = [
        '@theme_preference',
        'user_locale',
        `sb-${supabaseProjectId}-auth-token`, // Supabase auth token pattern
      ];
      
      // Filter out essential keys - keep auth tokens and user preferences
      const keysToRemove = allKeys.filter(key => {
        // Keep Supabase auth tokens
        if (key.includes('sb-') && key.includes('auth-token')) {
          return false;
        }
        // Keep theme and language preferences
        if (essentialKeys.some(essential => key === essential || key.includes(essential))) {
          return false;
        }
        return true;
      });

      // Remove non-essential keys
      if (keysToRemove.length > 0) {
        await AsyncStorage.multiRemove(keysToRemove);
      }

      // Clear Google account cache so next sign-in shows account picker
      await clearGoogleAccount();

      // Also clear web localStorage if on web (but keep auth)
      if (typeof window !== 'undefined' && window.localStorage) {
        const localStorageKeys = Object.keys(window.localStorage);
        
        localStorageKeys.forEach(key => {
          // Keep Supabase auth tokens
          if (key.includes('sb-') && key.includes('auth-token')) {
            return;
          }
          // Remove everything else
          window.localStorage.removeItem(key);
        });
      }

      showSuccess('Cache Cleared', 'App cache has been cleared successfully. Essential data has been preserved.');
    } catch (error: any) {
      console.error('Error clearing cache:', error);
      showError('Clear Cache Failed', error.message || 'Failed to clear cache. Please try again.');
    } finally {
      setClearingCache(false);
    }
  };

  const handleDeleteAccount = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setDeleteUnderstoodChecked(false);
    setDeleteConfirmationInput('');
    setShowDisclaimerModal(true);
  };

  // Localized so a Spanish-speaking user isn't asked to type an English
  // word to prove they read a Spanish disclaimer -- matched case- and
  // whitespace-insensitively.
  const deleteConfirmationWord = tSettings('deleteDisclaimer.confirmWord', 'DELETE');
  const canConfirmDeleteDisclaimer =
    deleteUnderstoodChecked &&
    deleteConfirmationInput.trim().toUpperCase() === deleteConfirmationWord.trim().toUpperCase();

  const handleDisclaimerConfirm = () => {
    if (!canConfirmDeleteDisclaimer) return;
    setShowDisclaimerModal(false);
    setDeleteUnderstoodChecked(false);
    setDeleteConfirmationInput('');
    setShowDeleteConfirm(true);
    setOtpCode('');
    setOtpSent(false);
  };

  const sendDeleteOtp = async () => {
    console.log('sendDeleteOtp called, user email:', user?.email);
    
    if (!user?.email) {
      console.error('No user email found');
      showError('Error', 'User email not found. Please try logging in again.');
      setShowDeleteConfirm(false);
      return;
    }

    try {
      setSendingOtp(true);
      console.log('Sending OTP to:', user.email);
      
      const result = await apiClient.post('/auth/delete-account-otp', { email: user.email }, { skipEventSegment: true });
      console.log('OTP response:', result);

      if (!result.success) {
        throw new Error(result.error || 'Failed to send verification code');
      }

      setOtpSent(true);
      console.log('OTP sent successfully, showing success message');
      showSuccess('Code Sent', 'Please check your email for the 6-digit verification code.');
    } catch (error: any) {
      console.error('Error sending OTP:', error);
      showError('Send Failed', error.message || 'Failed to send verification code. Please try again.');
      // Don't close modal on error, let user try again
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.length !== 6) {
      showError('Invalid Code', 'Please enter a valid 6-digit code.');
      return;
    }

    if (!user?.email) {
      showError('Error', 'User email not found. Please try logging in again.');
      return;
    }

    try {
      setVerifyingOtp(true);
      
      const result = await apiClient.post('/auth/delete-account-otp/verify', { 
          email: user.email,
          code: otpCode 
      }, { skipEventSegment: true });

      if (!result.success) {
        throw new Error(result.error || 'Invalid verification code');
      }

      // OTP verified, proceed with account deletion
      await proceedWithDeletion();
    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      showError('Verification Failed', error.message || 'Invalid code. Please try again.');
      setOtpCode('');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const proceedWithDeletion = async () => {
    try {
      setDeletingAccount(true);
      setShowDeleteConfirm(false);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      if (!user?.id) {
        showError('Error', 'User not found. Please try logging in again.');
        return;
      }

      // Store user email and name before deletion (for sending confirmation email)
      const userEmail = user.email;
      const userName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0];

      // The server derives the account ID from the verified session. OAuth
      // providers can expose a Better Auth ID here while the API bearer token
      // belongs to the linked Supabase account, so never send a client ID as
      // the deletion target.
      const deleteResult = await apiClient.post('/auth/delete-account', {}, { skipEventSegment: true });

      if (!deleteResult.success) {
        const errorMessage = deleteResult.error || 'Failed to delete account';
        console.error('Error deleting user account:', errorMessage);
        throw new Error(errorMessage);
      }

      // Send confirmation email (don't wait for it, as it's not critical)
      if (userEmail) {
        try {
          await apiClient.post('/auth/delete-account-email', { 
              email: userEmail,
              userName: userName 
          }, { skipEventSegment: true });
          // Don't wait for response or throw errors - email is not critical
        } catch (emailError) {
          console.error('Error sending deletion confirmation email:', emailError);
          // Continue with deletion even if email fails
        }
      }

      // Sign out the user
      await signOut();

      // Clear all local storage
      await AsyncStorage.clear();
      
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.clear();
      }

      showSuccess('Account Deleted', 'Your account has been deleted successfully. A confirmation email has been sent.');
      
      // Navigate to home/auth screen
      setTimeout(() => {
        router.replace('/');
      }, 2000);

    } catch (error: any) {
      console.error('Error deleting account:', error);
      showError('Delete Failed', error.message || 'Failed to delete account. Please contact support.');
    } finally {
      setDeletingAccount(false);
      setOtpCode('');
      setOtpSent(false);
    }
  };

  const renderSettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    rightComponent,
    showChevron = false,
    disabled = false,
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightComponent?: React.ReactNode;
    showChevron?: boolean;
    disabled?: boolean;
  }) => (
    <TouchableOpacity
      style={[styles.settingItem, disabled && styles.settingItemDisabled]}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress || disabled}
    >
      <View style={styles.settingItemLeft}>
        <View style={styles.iconContainer}>
          <Ionicons name={icon as any} size={22} color={colors.primary} />
        </View>
        <View style={styles.settingItemContent}>
          <Text style={styles.settingItemTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingItemSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.settingItemRight}>
        {rightComponent}
        {showChevron && (
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        )}
      </View>
    </TouchableOpacity>
  );

  // Profile-style group: one card per section, rows separated by dividers.
  const renderGroup = (rows: React.ReactElement<{ children?: React.ReactNode }>) => {
    const items = React.Children.toArray(rows.props.children);
    return (
      <View style={styles.card}>
        {items.map((item, index) => (
          <React.Fragment key={index}>
            {index > 0 && <View style={styles.rowDivider} />}
            {item}
          </React.Fragment>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={settingsScrollRef}
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: embedded ? 0 : topInset, paddingBottom: bottomInset }}
      >
        <View style={column}>
        {embedded && onBack && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={tSettings('profileSettingsBack', 'Back to Profile')}
            style={[styles.authenticatorBack, styles.profileSettingsBack]}
            onPress={onBack}
          >
            <Ionicons name="arrow-back" size={18} color={colors.text.primary} />
            <Text style={styles.authenticatorBackText}>{tSettings('profileSettingsBack', 'Back to Profile')}</Text>
          </TouchableOpacity>
        )}
        {/* App Settings */}
        <View style={[styles.section, styles.firstSection]}>
          <Text style={styles.sectionTitle}>{tSettings('appSettings', 'App Settings')}</Text>
          {renderGroup(<>

          {renderSettingItem({
            icon: isDark ? 'moon' : 'moon-outline',
            title: tSettings('darkMode', 'Dark Mode'),
            subtitle: tSettings('darkModeSubtitle', 'Switch between light and dark themes'),
            rightComponent: (
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#e5e7eb', true: colors.primary }}
                thumbColor={isDark ? '#4f46e5' : '#f3f4f6'}
              />
            ),
          })}

          {renderSettingItem({
            icon: 'language-outline',
            title: tSettings('language', 'Language'),
            subtitle: getLanguageName(locale),
            onPress: handleLanguageChange,
            showChevron: true,
          })}

          {renderSettingItem({
            icon: 'notifications-outline',
            title: tSettings('pushNotifications', 'Push Notifications'),
            subtitle: tSettings('pushNotificationsSubtitle', 'Receive notifications about events and updates'),
            rightComponent: (
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#e5e7eb', true: colors.primary }}
                thumbColor={notifications ? '#4f46e5' : '#f3f4f6'}
              />
            ),
          })}

          {renderSettingItem({
            icon: 'eye-outline',
            title: tSettings('animations', 'Animations'),
            subtitle: tSettings('animationsSubtitle', 'Enable smooth transitions and animations'),
            rightComponent: (
              <Switch
                value={animationsEnabled}
                onValueChange={handleAnimationsToggle}
                trackColor={{ false: '#e5e7eb', true: colors.primary }}
                thumbColor={animationsEnabled ? '#4f46e5' : '#f3f4f6'}
              />
            ),
          })}

          {renderSettingItem({
            icon: 'globe-outline',
            title: tSettings('showAllTenants', 'Show all HASHPASS events'),
            subtitle: !showAllTenantsEditable
              ? tSettings(
                  'showAllTenantsMainSubtitle',
                  'This is the main HASHPASS app, so every event and pass is always shown',
                )
              : showAllTenants
                ? tSettings(
                    'showAllTenantsOnSubtitle',
                    'Showing events and passes from every HASHPASS tenant, not just this one',
                  )
                : tSettings(
                    'showAllTenantsOffSubtitle',
                    'Only this event’s own passes and events are shown here',
                  ),
            disabled: !showAllTenantsEditable,
            rightComponent: (
              <Switch
                value={showAllTenants}
                onValueChange={handleShowAllTenantsToggle}
                disabled={!showAllTenantsEditable}
                trackColor={{ false: '#e5e7eb', true: colors.primary }}
                thumbColor={showAllTenants ? '#4f46e5' : '#f3f4f6'}
              />
            ),
          })}
          </>)}
        </View>

        {/* Calendar Connections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {tSettings('calendarConnections.title', 'Calendar Connections')}
          </Text>
          {renderGroup(<>

          {renderSettingItem({
            icon: 'logo-google',
            title: tSettings('calendarConnections.googleTitle', 'Google Calendar'),
            subtitle: tSettings(
              'calendarConnections.googleSubtitle',
              'Subscribe to live HASHPASS event schedules',
            ),
            onPress: () => connectCalendar('google'),
            showChevron: true,
          })}

          {renderSettingItem({
            icon: 'logo-apple',
            title: tSettings('calendarConnections.appleTitle', 'Apple Calendar'),
            subtitle: tSettings(
              'calendarConnections.appleSubtitle',
              'Add the HASHPASS schedule as a subscribed calendar',
            ),
            onPress: () => connectCalendar('apple'),
            showChevron: true,
          })}

          {renderSettingItem({
            icon: 'calendar-outline',
            title: tSettings('calendarConnections.notionTitle', 'Notion Calendar'),
            subtitle: tSettings(
              'calendarConnections.notionSubtitle',
              'Use the connected Google calendar in Notion Calendar',
            ),
            onPress: () => connectCalendar('notion'),
            showChevron: true,
          })}
          </>)}
        </View>

        {/* Tutorial Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{tSettings('tutorials', 'Tutorials')}</Text>
          {renderGroup(<>

          {renderSettingItem({
            icon: 'school-outline',
            title: tSettings('mainTutorial', 'Main Screen Tutorial'),
            subtitle: mainTutorialCompleted ? tSettings('mainTutorialCompleted', 'Completed') : tSettings('mainTutorialNotCompleted', 'Not completed'),
            onPress: async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              await resetTutorial('main');
              showSuccess('Tutorial Reset', 'The main screen tutorial will start automatically when you visit the Events screen.');
              // Navigate after a delay to ensure state is fully updated and preferences reloaded
              setTimeout(() => {
                router.push('./events');
              }, 1000);
            },
            showChevron: true,
          })}

          {renderSettingItem({
            icon: 'people-outline',
            title: tSettings('networkingTutorial', 'Networking Tutorial'),
            subtitle: networkingTutorialCompleted ? tSettings('networkingTutorialCompleted', 'Completed') : tSettings('networkingTutorialNotCompleted', 'Not completed'),
            onPress: async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              await resetTutorial('networking');
              showSuccess('Tutorial Reset', tSettings('networking.tutorialResetMessage') || 'The networking tutorial will start automatically when you visit the networking center.');
              // Navigate after a short delay to ensure state is updated
              setTimeout(() => {
                router.push(buildEventPath(undefined, 'networking') as any);
              }, 500);
            },
            showChevron: true,
          })}

          {renderSettingItem({
            icon: 'refresh-outline',
            title: tSettings('resetAllTutorials', 'Reset All Tutorials'),
            subtitle: tSettings('resetAllTutorialsSubtitle', 'Restart all tutorials from the beginning'),
            onPress: () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              Alert.alert(
                'Reset All Tutorials',
                'This will reset both the main screen and networking tutorials. They will start automatically the next time you visit those screens.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Reset',
                    style: 'destructive',
                    onPress: async () => {
                      await resetAllTutorials();
                      showSuccess('Tutorials Reset', 'All tutorials have been reset and will start automatically.');
                    },
                  },
                ]
              );
            },
            showChevron: true,
          })}
          </>)}
        </View>

        {/* Security Settings */}
        <View
          style={styles.section}
          onLayout={(event) => { securitySettingsOffset.current = event.nativeEvent.layout.y; }}
        >
          <Text style={styles.sectionTitle}>{tSettings('security', 'Security')}</Text>
          {renderGroup(<>

          {renderSettingItem({
            icon: 'finger-print-outline',
            title: tSettings('biometric', 'Biometric Authentication'),
            subtitle: tSettings('biometricSubtitle', 'Use fingerprint or face recognition'),
            rightComponent: (
              <Switch
                value={biometricAuth}
                onValueChange={setBiometricAuth}
                trackColor={{ false: '#e5e7eb', true: colors.primary }}
                thumbColor={biometricAuth ? '#4f46e5' : '#f3f4f6'}
              />
            ),
          })}

          {renderSettingItem({
            icon: 'shield-checkmark-outline',
            title: tSettings('twoStepVerification', 'Two-step verification'),
            subtitle: authenticatorStatusLoading
              ? tSettings('twoStepVerificationChecking', 'Checking security status…')
              : authenticatorStatusUnavailable
                ? tSettings('twoStepVerificationUnavailable', 'Status unavailable. Tap to retry.')
                : authenticatorEnabled
                  ? tSettings('twoStepVerificationEnabled', 'Enabled · Wallet unlock uses your authenticator app after your PIN.')
                  : tSettings('twoStepVerificationOptional', 'Optional · PIN-only access works. Set up an authenticator app for stronger security; email confirms setup.'),
            onPress: authenticatorStatusUnavailable
              ? () => { void refreshAuthenticatorStatus(); }
              : authenticatorEnabled
                ? undefined
                : openAuthenticatorSetup,
            showChevron: authenticatorStatusUnavailable || !authenticatorEnabled,
            disabled: authenticatorStatusLoading,
          })}

          {renderSettingItem({
            icon: 'phone-portrait-outline',
            title: tSettings('trustedPhone', 'Trusted phone'),
            subtitle: trustedPhoneLast4s.length
              ? tSettings('trustedPhoneVerifiedSuffix', `${trustedPhoneLast4s.length} trusted phone${trustedPhoneLast4s.length === 1 ? '' : 's'} saved`)
              : tSettings('trustedPhoneSubtitle', 'Add a verified number for SMS sign-in'),
            onPress: () => setShowTrustedPhoneModal(true),
            showChevron: true,
          })}

          {renderSettingItem({
            icon: 'lock-closed-outline',
            title: tSettings('changePassword', 'Change Password'),
            subtitle: tSettings('changePasswordSubtitle', 'Update your account password'),
            onPress: () => {
              Alert.alert('Coming Soon', 'Password change feature will be available soon.');
            },
            showChevron: true,
          })}

          {isNativeGoogleSigninActive && renderSettingItem({
            icon: 'logo-google',
            title: tSettings('resetGoogleAccount', 'Reset Google Account'),
            subtitle: tSettings('resetGoogleAccountSubtitle', 'Force account picker on next Google sign-in'),
            onPress: async () => {
              await clearGoogleAccount();
              showSuccess('Google Account Reset', 'The cached Google account has been cleared. You will be prompted to choose an account on your next sign-in.');
            },
          })}
          </>)}
        </View>

        {/* Privacy Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{tSettings('privacy_section', 'Privacy')}</Text>
          {renderGroup(<>

          {renderSettingItem({
            icon: 'shield-outline',
            title: tSettings('dataUsage', 'Data Usage'),
            subtitle: tSettings('dataUsageSubtitle', 'Allow app to collect usage data for improvements'),
            rightComponent: (
              <Switch
                value={dataUsage}
                onValueChange={setDataUsage}
                trackColor={{ false: '#e5e7eb', true: colors.primary }}
                thumbColor={dataUsage ? '#4f46e5' : '#f3f4f6'}
              />
            ),
          })}

          {renderSettingItem({
            icon: 'mail-outline',
            title: tSettings('marketingEmails', 'HASHPASS updates'),
            subtitle: marketingEmailsLoading
              ? tSettings('marketingEmailsLoading', 'Loading email preferences...')
              : marketingEmailsLoadFailed
                ? tSettings('marketingEmailsLoadFailed', 'Preference unavailable. Tap to retry.')
                : marketingEmailsSaving
                  ? tSettings('marketingEmailsSaving', 'Saving preference...')
                  : marketingEmails
                    ? tSettings('marketingEmailsEnabled', 'Email updates on · Unsubscribe anytime.')
                    : tSettings('marketingEmailsDisabled', 'Optional email updates · Turn on anytime.'),
            rightComponent: (
              <Switch
                value={marketingEmails}
                onValueChange={(enabled) => handleMarketingPreferenceToggle('hashpass_updates', enabled)}
                disabled={marketingEmailsLoading || marketingEmailsSaving || marketingEmailsLoadFailed}
                accessibilityLabel={tSettings('marketingEmails', 'HASHPASS updates')}
                accessibilityState={{
                  checked: marketingEmails,
                  disabled: marketingEmailsLoading || marketingEmailsSaving || marketingEmailsLoadFailed,
                }}
                trackColor={{ false: '#e5e7eb', true: colors.primary }}
                thumbColor={marketingEmails ? '#4f46e5' : '#f3f4f6'}
              />
            ),
            onPress: marketingEmailsLoadFailed
              ? () => setMarketingEmailsRefresh((current) => current + 1)
              : undefined,
            showChevron: marketingEmailsLoadFailed,
          })}

          {renderSettingItem({
            icon: 'people-outline',
            title: tSettings('partnerPromotions', 'Partner offers'),
            subtitle: marketingEmailsLoading
              ? tSettings('marketingEmailsLoading', 'Loading email preferences...')
              : marketingEmailsLoadFailed
                ? tSettings('marketingEmailsLoadFailed', 'Preference unavailable. Tap to retry.')
                : marketingEmailsSaving
                  ? tSettings('marketingEmailsSaving', 'Saving preference...')
                  : partnerPromotions
                    ? tSettings('partnerPromotionsEnabled', 'Contact sharing on · Change anytime.')
                    : tSettings('partnerPromotionsDisabled', 'Optional partner offers.'),
            rightComponent: (
              <Switch
                value={partnerPromotions}
                onValueChange={(enabled) => handleMarketingPreferenceToggle('partner_promotions', enabled)}
                disabled={marketingEmailsLoading || marketingEmailsSaving || marketingEmailsLoadFailed}
                accessibilityLabel={tSettings('partnerPromotions', 'Partner offers')}
                accessibilityState={{
                  checked: partnerPromotions,
                  disabled: marketingEmailsLoading || marketingEmailsSaving || marketingEmailsLoadFailed,
                }}
                trackColor={{ false: '#e5e7eb', true: colors.primary }}
                thumbColor={partnerPromotions ? '#4f46e5' : '#f3f4f6'}
              />
            ),
            onPress: marketingEmailsLoadFailed
              ? () => setMarketingEmailsRefresh((current) => current + 1)
              : undefined,
            showChevron: marketingEmailsLoadFailed,
          })}

          {renderSettingItem({
            icon: 'trash-outline',
            title: tSettings('clearCache', 'Clear Cache'),
            subtitle: clearingCache ? tSettings('clearingCache', 'Clearing...') : tSettings('clearCacheSubtitle', 'Free up storage space'),
            onPress: handleClearCache,
            showChevron: false,
            disabled: clearingCache,
          })}

          {renderSettingItem({
            icon: 'warning-outline',
            title: tSettings('deleteAccount', 'Delete Account'),
            subtitle: deletingAccount ? tSettings('deleteConfirm.deleting', 'Deleting...') : tSettings('deleteAccountSubtitle', 'Permanently delete your account and all data'),
            onPress: handleDeleteAccount,
            showChevron: true,
            disabled: deletingAccount,
          })}
          </>)}
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{tSettings('about', 'About')}</Text>
          {renderGroup(<>

          {renderSettingItem({
            icon: 'information-circle-outline',
            title: tSettings('appVersion', 'App Version'),
            subtitle: `HASHPASS v${version}`,
            onPress: () => setShowVersionModal(true),
            showChevron: true,
          })}

          {renderSettingItem({
            icon: 'help-circle-outline',
            title: tSettings('helpSupport', 'Help & Support'),
            subtitle: tSettings('helpSupportSubtitle', 'Get help and contact support'),
            onPress: () => {
              router.push('/(shared)/support');
            },
            showChevron: true,
          })}

          {renderSettingItem({
            icon: 'document-text-outline',
            title: t({ id: 'terms.title', message: 'Terms of Service' }),
            subtitle: t({ id: 'settings.terms.subtitle', message: 'Read our terms and conditions' }),
            onPress: () => {
              router.push('/(shared)/terms');
            },
            showChevron: true,
          })}

          {renderSettingItem({
            icon: 'shield-checkmark-outline',
            title: t({ id: 'privacy.title', message: 'Privacy Policy' }),
            subtitle: t({ id: 'settings.privacy.subtitle', message: 'Learn how we protect your data' }),
            onPress: () => {
              router.push('/(shared)/privacy');
            },
            showChevron: true,
          })}
          </>)}
        </View>
        </View>

      </ScrollView>

      <Modal
        visible={showAuthenticatorSetup}
        transparent
        animationType="fade"
        onRequestClose={closeAuthenticatorSetup}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.authenticatorSetupContent]}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={tSettings('twoStepVerificationBack', 'Back to settings')}
              style={styles.authenticatorBack}
              onPress={closeAuthenticatorSetup}
            >
              <Ionicons name="arrow-back" size={18} color={colors.text.primary} />
              <Text style={styles.authenticatorBackText}>{tSettings('twoStepVerificationBack', 'Back to settings')}</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{tSettings('twoStepVerificationSetupTitle', 'Set up two-step verification')}</Text>
            <Text style={styles.modalMessage}>
              {tSettings('twoStepVerificationSetupBody', 'Confirm your PIN and email, then add an authenticator app. Wallet access will use your PIN and authenticator code. You can go back and keep using PIN-only access.')}
            </Text>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.authenticatorSetupBody}>
              <PinFlow
                mode={isDark ? 'dark' : 'light'}
                pin={securityPin}
                scope="wallet:unlock"
                intent="unlock"
                onDone={closeAuthenticatorSetup}
                onCancel={closeAuthenticatorSetup}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      <VersionDetailsModal
        visible={showVersionModal}
        onClose={() => setShowVersionModal(false)}
      />

      <Modal
        visible={showTrustedPhoneModal}
        transparent
        animationType="fade"
        onRequestClose={() => closeTrustedPhoneModal()}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {tSettings('trustedPhoneModalTitle', 'Add a trusted phone')}
            </Text>
            <Text style={styles.modalMessage}>
              {trustedPhoneLast4s.length >= 2
                ? tSettings('trustedPhoneLimitBody', 'Use either saved number to sign in by SMS.')
                : trustedPhoneChallengeId
                ? tSettings('trustedPhoneVerifyMessage', 'Enter the six-digit code sent to your phone.')
                : tSettings('trustedPhoneAddMessage', 'Use international format. This number will be required for SMS sign-in.')}
            </Text>
            {trustedPhoneLast4s.length >= 2 ? null : !trustedPhoneChallengeId ? (
              <TextInput
                style={styles.modalInput}
                value={trustedPhone}
                onChangeText={setTrustedPhone}
                placeholder="+14155552671"
                placeholderTextColor={colors.text.secondary}
                keyboardType="phone-pad"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!trustedPhoneBusy}
                accessibilityLabel={tSettings('trustedPhoneInputLabel', 'Phone number in international format')}
              />
            ) : (
              <TextInput
                style={styles.modalInput}
                value={trustedPhoneCode}
                onChangeText={(value) => setTrustedPhoneCode(value.replace(/[^0-9]/g, '').slice(0, 6))}
                placeholder={tSettings('trustedPhoneCodePlaceholder', 'Six-digit code')}
                placeholderTextColor={colors.text.secondary}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                maxLength={6}
                editable={!trustedPhoneBusy}
                accessibilityLabel={tSettings('trustedPhoneCodeLabel', 'SMS verification code')}
              />
            )}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => closeTrustedPhoneModal()}
                disabled={trustedPhoneBusy}
              >
                <Text style={styles.modalButtonCancelText}>{tSettings('cancel', 'Cancel')}</Text>
              </TouchableOpacity>
              {trustedPhoneLast4s.length < 2 ? (
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary, trustedPhoneBusy && styles.modalButtonDisabled]}
                onPress={trustedPhoneChallengeId ? verifyTrustedPhoneEnrollment : startTrustedPhoneEnrollment}
                disabled={trustedPhoneBusy || (trustedPhoneChallengeId ? trustedPhoneCode.length !== 6 : !trustedPhone.trim())}
              >
                <Text style={styles.modalButtonPrimaryText}>
                  {trustedPhoneBusy
                    ? tSettings('trustedPhoneWorking', 'Working...')
                    : trustedPhoneChallengeId
                      ? tSettings('trustedPhoneVerify', 'Verify')
                      : tSettings('trustedPhoneSendCode', 'Send code')}
                </Text>
              </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Disclaimer Modal */}
      <Modal
        visible={showDisclaimerModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setShowDisclaimerModal(false);
          setDeleteUnderstoodChecked(false);
          setDeleteConfirmationInput('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.disclaimerCard}>
            {/* Top accent bar */}
            <View style={styles.disclaimerAccentBar} />

            <View style={styles.disclaimerBody}>
              {/* Icon — inline SVG so web never falls back to a font glyph */}
              <View style={styles.disclaimerIconWrap}>
                <View style={styles.disclaimerIconInner}>
                  <Svg width={34} height={34} viewBox="0 0 24 24" fill="none">
                    <SvgCircle cx="12" cy="12" r="10" stroke="#af0d01" strokeWidth="1.5" />
                    <SvgPath d="M12 7v5.5" stroke="#af0d01" strokeWidth="1.5" strokeLinecap="round" />
                    <SvgCircle cx="12" cy="16.5" r="0.9" fill="#af0d01" />
                  </Svg>
                </View>
              </View>

              <Text style={styles.disclaimerTitle}>{tSettings('deleteDisclaimer.title', 'Delete Account')}</Text>
              <Text style={styles.disclaimerSubtitle}>{tSettings('deleteDisclaimer.subtitle', 'This action is permanent and cannot be undone')}</Text>

              {/* Bullet points */}
              <View style={styles.disclaimerList}>
                {[
                  tSettings('deleteDisclaimer.bullet1', 'All your data will be permanently deleted from our systems'),
                  tSettings('deleteDisclaimer.bullet2', 'We do not retain any of your personal information after deletion'),
                  tSettings('deleteDisclaimer.bullet3', 'Your passes, connections, and history will be lost forever'),
                ].map((text, i) => (
                  <View key={i} style={styles.disclaimerRow}>
                    <View style={styles.disclaimerBulletDot} />
                    <Text style={styles.disclaimerRowText}>{text}</Text>
                  </View>
                ))}
              </View>

              {/* Divider */}
              <View style={styles.disclaimerDivider} />

              {/* Legal links -- point at whichever environment (local dev /
                  dev.hashpass.tech / hashpass.tech) this build is actually
                  running against, not a hardcoded production URL. */}
              <View style={styles.disclaimerLinks}>
                <TouchableOpacity onPress={() => Linking.openURL(`${getHashpassWebOrigin()}/terms`)}>
                  <Text style={styles.disclaimerLink}>{tSettings('deleteDisclaimer.terms', 'Terms of Service')}</Text>
                </TouchableOpacity>
                <Text style={styles.disclaimerLinkSep}>·</Text>
                <TouchableOpacity onPress={() => Linking.openURL(`${getHashpassWebOrigin()}/privacy`)}>
                  <Text style={styles.disclaimerLink}>{tSettings('deleteDisclaimer.privacy', 'Privacy Policy')}</Text>
                </TouchableOpacity>
              </View>

              {/* Explicit understanding gate: an irreversible, destructive
                  action should take more than one accidental tap. Both the
                  checkbox and the typed word are required -- see
                  canConfirmDeleteDisclaimer above. */}
              <TouchableOpacity
                style={styles.disclaimerCheckboxRow}
                onPress={() => setDeleteUnderstoodChecked((v) => !v)}
                activeOpacity={0.7}
              >
                <View style={[styles.disclaimerCheckbox, deleteUnderstoodChecked && styles.disclaimerCheckboxChecked]}>
                  {deleteUnderstoodChecked && (
                    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                      <SvgPath d="M4 12l5 5L20 6" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </Svg>
                  )}
                </View>
                <Text style={styles.disclaimerCheckboxLabel}>
                  {tSettings('deleteDisclaimer.understoodCheckbox', 'I understand this deletes all my data and cannot be undone')}
                </Text>
              </TouchableOpacity>

              <View style={styles.disclaimerConfirmInputWrap}>
                <Text style={styles.disclaimerConfirmInputLabel}>
                  {tSettings('deleteDisclaimer.typeToConfirm', 'Type {word} to confirm', { word: deleteConfirmationWord })}
                </Text>
                <TextInput
                  style={styles.disclaimerConfirmInput}
                  value={deleteConfirmationInput}
                  onChangeText={setDeleteConfirmationInput}
                  placeholder={deleteConfirmationWord}
                  placeholderTextColor={colors.text.secondary}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  autoComplete="off"
                />
              </View>

              {/* Actions */}
              <TouchableOpacity
                style={[styles.disclaimerDeleteBtn, !canConfirmDeleteDisclaimer && { opacity: 0.5 }]}
                onPress={handleDisclaimerConfirm}
                activeOpacity={0.85}
                disabled={!canConfirmDeleteDisclaimer}
              >
                <View style={{ marginRight: 7 }}>
                  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                    <SvgPath d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <SvgPath d="M10 11v6M14 11v6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                  </Svg>
                </View>
                <Text style={styles.disclaimerDeleteBtnText}>{tSettings('deleteDisclaimer.confirm', 'I Understand, Continue')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.disclaimerCancelBtn}
                onPress={() => {
                  setShowDisclaimerModal(false);
                  setDeleteUnderstoodChecked(false);
                  setDeleteConfirmationInput('');
                }}
                activeOpacity={0.6}
              >
                <Text style={styles.disclaimerCancelBtnText}>{tSettings('deleteDisclaimer.cancel', 'Cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <Modal
        visible={showDeleteConfirm}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          if (!sendingOtp && !verifyingOtp && !deletingAccount) {
            setShowDeleteConfirm(false);
            setOtpCode('');
            setOtpSent(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.disclaimerCard}>
            {/* Top accent bar */}
            <View style={styles.disclaimerAccentBar} />

            <View style={styles.disclaimerBody}>
              {/* Icon */}
              <View style={styles.disclaimerIconWrap}>
                <View style={styles.disclaimerIconInner}>
                  <Svg width={34} height={34} viewBox="0 0 24 24" fill="none">
                    <SvgPath d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 01-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 011-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 011.52 0C14.51 3.81 17 5 19 5a1 1 0 011 1z" stroke="#af0d01" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <SvgPath d="M9 12l2 2 4-4" stroke="#af0d01" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </View>
              </View>

              <Text style={styles.disclaimerTitle}>{tSettings('deleteConfirm.title', 'Confirm Account Deletion')}</Text>

              {!otpSent ? (
                <>
                  <Text style={[styles.disclaimerRowText, { textAlign: 'center', marginBottom: 12 }]}>
                    {tSettings('deleteConfirm.sendCodeMessage', 'A verification code will be sent to your email address to confirm account deletion.')}
                  </Text>
                  {user?.email && (
                    <Text style={styles.confirmEmail}>{user.email}</Text>
                  )}
                  <TouchableOpacity
                    style={[styles.disclaimerDeleteBtn, sendingOtp && { opacity: 0.6 }]}
                    onPress={sendDeleteOtp}
                    disabled={sendingOtp}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.disclaimerDeleteBtnText}>
                      {sendingOtp ? tSettings('deleteConfirm.sending', 'Sending...') : tSettings('deleteConfirm.sendCode', 'Send Code')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.disclaimerCancelBtn}
                    onPress={() => { setShowDeleteConfirm(false); setOtpCode(''); setOtpSent(false); }}
                    disabled={sendingOtp}
                    activeOpacity={0.6}
                  >
                    <Text style={styles.disclaimerCancelBtnText}>{tSettings('deleteConfirm.cancel', 'Cancel')}</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={[styles.disclaimerRowText, { textAlign: 'center', marginBottom: 8 }]}>
                    {tSettings('deleteConfirm.enterCode', 'Enter the 6-digit verification code sent to:')}
                  </Text>
                  {user?.email && (
                    <Text style={styles.confirmEmail}>{user.email}</Text>
                  )}
                  <TextInput
                    ref={otpInputRef}
                    style={styles.modalInput}
                    value={otpCode}
                    onChangeText={(text) => setOtpCode(text.replace(/[^0-9]/g, '').slice(0, 6))}
                    placeholder={tSettings('deleteConfirm.placeholder', 'Enter 6-digit code')}
                    placeholderTextColor={colors.text.secondary}
                    keyboardType="numeric"
                    maxLength={6}
                    textContentType="oneTimeCode"
                    editable={!verifyingOtp && !deletingAccount}
                    selectTextOnFocus={false}
                  />
                  <TouchableOpacity
                    style={styles.resendButton}
                    onPress={sendDeleteOtp}
                    disabled={sendingOtp || verifyingOtp || deletingAccount}
                  >
                    <Text style={styles.resendButtonText}>
                      {sendingOtp ? tSettings('deleteConfirm.sending', 'Sending...') : tSettings('deleteConfirm.resend', "Didn't receive code? Resend")}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.disclaimerDeleteBtn, (otpCode.length !== 6 || verifyingOtp || deletingAccount) && { opacity: 0.5 }]}
                    onPress={handleVerifyOtp}
                    disabled={otpCode.length !== 6 || verifyingOtp || deletingAccount}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.disclaimerDeleteBtnText}>
                      {deletingAccount
                        ? tSettings('deleteConfirm.deleting', 'Deleting...')
                        : verifyingOtp
                        ? tSettings('deleteConfirm.verifying', 'Verifying...')
                        : tSettings('deleteConfirm.verify', 'Verify & Delete')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.disclaimerCancelBtn}
                    onPress={() => { setShowDeleteConfirm(false); setOtpCode(''); setOtpSent(false); }}
                    disabled={verifyingOtp || deletingAccount}
                    activeOpacity={0.6}
                  >
                    <Text style={styles.disclaimerCancelBtnText}>{tSettings('deleteConfirm.cancel', 'Cancel')}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const getStyles = (isDark: boolean, colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? colors.background?.default || '#000000' : colors.background?.paper || '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    marginHorizontal: DASHBOARD_PAGE_SIDE_PADDING,
  },
  card: {
    backgroundColor: colors.card?.default || (isDark ? '#1a1a1a' : '#FFFFFF'),
    borderRadius: uiTokens.radius.media,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#333333' : 'transparent',
  },
  rowDivider: {
    height: 1,
    marginLeft: 76,
    backgroundColor: isDark ? '#333333' : '#E0E0E0',
  },
  firstSection: {
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 12,
    marginLeft: 4,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 72,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: uiTokens.radius.circle,
    backgroundColor: `${colors.primary}1A`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingItemContent: {
    flex: 1,
    minWidth: 0,
  },
  settingItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: 2,
  },
  settingItemSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  settingItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    marginLeft: 12,
  },
  signOutSection: {
    marginTop: 32,
    marginBottom: 32,
    marginHorizontal: 20,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: colors.background.paper,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ef4444',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
    marginLeft: 8,
  },
  settingItemDisabled: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.background.paper,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  authenticatorSetupContent: {
    maxWidth: 520,
    maxHeight: '92%',
    flexShrink: 1,
  },
  authenticatorBack: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: uiTokens.space.xs,
    marginBottom: uiTokens.space.md,
  },
  profileSettingsBack: {
    marginTop: uiTokens.space.md,
    marginHorizontal: 20,
    marginBottom: 0,
  },
  authenticatorBackText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  authenticatorSetupBody: {
    gap: uiTokens.space.lg,
    paddingBottom: uiTokens.space.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 16,
    lineHeight: 20,
    textAlign: 'center',
  },
  modalBoldText: {
    fontWeight: 'bold',
    color: '#F44336',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text.primary,
    backgroundColor: colors.background.default,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: colors.background.default,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  modalButtonCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  modalButtonDelete: {
    backgroundColor: '#F44336',
  },
  modalButtonPrimary: {
    backgroundColor: colors.primary,
  },
  modalButtonPrimaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: uiTokens.colors.light.onAccent,
  },
  modalButtonDisabled: {
    opacity: 0.5,
    backgroundColor: '#999',
  },
  modalButtonDeleteText: {
    fontSize: 16,
    fontWeight: '600',
    color: uiTokens.colors.light.onAccent,
  },
  resendButton: {
    marginTop: -12,
    marginBottom: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  resendButtonText: {
    fontSize: 14,
    color: colors.primary?.main || '#4f46e5',
    fontWeight: '500',
  },
  disclaimerCard: {
    backgroundColor: colors.background.paper,
    borderRadius: 20,
    width: '100%',
    maxWidth: 420,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 24px 64px rgba(0,0,0,0.22)' } as any
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.22,
          shadowRadius: 24,
          elevation: 20,
        }),
  },
  disclaimerAccentBar: {
    height: 4,
    backgroundColor: '#af0d01',
    width: '100%',
  },
  disclaimerBody: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  disclaimerIconWrap: {
    alignSelf: 'center',
    marginBottom: 14,
  },
  disclaimerIconInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: isDark ? 'rgba(175,13,1,0.15)' : 'rgba(175,13,1,0.07)',
    borderWidth: 1.5,
    borderColor: isDark ? 'rgba(175,13,1,0.3)' : 'rgba(175,13,1,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclaimerTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.text.primary,
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: 5,
  },
  disclaimerSubtitle: {
    fontSize: 13,
    color: '#af0d01',
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 18,
    letterSpacing: 0.1,
  },
  disclaimerList: {
    backgroundColor: isDark ? 'rgba(175,13,1,0.08)' : 'rgba(175,13,1,0.04)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(175,13,1,0.2)' : 'rgba(175,13,1,0.1)',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
    gap: 10,
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  disclaimerBulletDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#af0d01',
    marginTop: 6,
    marginRight: 10,
    flexShrink: 0,
  },
  disclaimerRowText: {
    flex: 1,
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 19,
  },
  disclaimerDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 12,
  },
  disclaimerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    gap: 6,
  },
  disclaimerLink: {
    fontSize: 12,
    color: '#af0d01',
    textDecorationLine: 'underline',
    opacity: 0.85,
  },
  disclaimerLinkSep: {
    fontSize: 12,
    color: colors.text.disabled,
  },
  disclaimerCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  disclaimerCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  disclaimerCheckboxChecked: {
    backgroundColor: '#af0d01',
    borderColor: '#af0d01',
  },
  disclaimerCheckboxLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.primary,
  },
  disclaimerConfirmInputWrap: {
    marginBottom: 18,
  },
  disclaimerConfirmInputLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: 6,
  },
  disclaimerConfirmInput: {
    borderWidth: 1.5,
    borderColor: colors.divider,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
    letterSpacing: 1,
  },
  disclaimerDeleteBtn: {
    backgroundColor: '#af0d01',
    borderRadius: 11,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 4px 14px rgba(175,13,1,0.35)' } as any
      : {
          shadowColor: '#af0d01',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 10,
          elevation: 6,
        }),
  },
  disclaimerDeleteBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.2,
  },
  disclaimerCancelBtn: {
    borderRadius: 11,
    paddingVertical: 11,
    alignItems: 'center',
  },
  disclaimerCancelBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  confirmEmail: {
    fontSize: 14,
    fontWeight: '600',
    color: '#af0d01',
    textAlign: 'center',
    marginBottom: 18,
    letterSpacing: 0.1,
  },
});
