import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { ActionButton } from '@hashpass/ui/primitives';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import type { ColorMode } from '@hashpass/ui/tokens';
import { useTranslation } from '../../i18n/i18n';
import { hapticLight } from '../../lib/haptics';
import { PIN_LENGTH } from '../../lib/setup';
import type { PinKeyAction, PinPadProps } from './types/PinPad.types';

export type { PinKeyAction, PinPadProps };

/** Maps a hardware key (web) to a pad action, so a keyboard behaves exactly like the keypad. */
export function pinKeyAction(key: string): PinKeyAction {
  if (/^[0-9]$/.test(key)) return { type: 'digit', digit: key };
  if (key === 'Backspace' || key === 'Delete') return { type: 'delete' };
  return null;
}

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
] as const;

/**
 * Four-digit entry. The digits live only in this component's state and are cleared the
 * moment the fourth one lands, so nothing retains a PIN after it has been handed to
 * `onComplete`. No motion is used, so there is nothing to tone down for reduced motion.
 */
export default function PinPad({ mode, title, hint, error, busy = false, disabled = false, onComplete }: PinPadProps) {
  const { t } = useTranslation('pin');
  const palette = uiPalette(mode);
  const { width, height } = useWindowDimensions();
  const compact = width < 480 || height < 700;
  const styles = useMemo(() => makeStyles(mode, compact), [mode, compact]);
  const [digits, setDigits] = useState('');
  const blocked = busy || disabled;

  const press = useCallback((digit: string) => {
    if (blocked) return;
    hapticLight();
    setDigits(current => {
      const next = current + digit;
      if (next.length < PIN_LENGTH) return next;
      // Hand over outside the state updater so React can safely re-run it.
      queueMicrotask(() => onComplete(next));
      return '';
    });
  }, [blocked, onComplete]);
  const erase = useCallback(() => { if (!blocked) { hapticLight(); setDigits(current => current.slice(0, -1)); } }, [blocked]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const action = pinKeyAction(event.key);
      if (!action) return;
      event.preventDefault();
      if (action.type === 'digit') press(action.digit); else erase();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [press, erase]);

  const key = (label: string, onPress: () => void, accessibilityLabel = label) => (
    <ActionButton key={accessibilityLabel} mode={mode} variant="secondary" label={label}
      labelStyle={styles.keyLabel} accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: blocked }} disabled={blocked} onPress={onPress}
      skin={{
        fill: palette.accentFill,
        onFill: palette.onAccent,
        soft: palette.raised,
        border: palette.border,
        accent: palette.accent,
      }}
      style={styles.key} />
  );

  return (
    <View style={styles.root}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {!!hint && <Text style={styles.hint}>{hint}</Text>}
      <View accessible accessibilityLabel={t('progress', '{count} of {total} digits entered', { count: digits.length, total: PIN_LENGTH })} style={styles.dots}>
        {Array.from({ length: PIN_LENGTH }, (_, index) => (
          <View key={index} style={[styles.dot, index < digits.length && { backgroundColor: palette.accentFill, borderColor: palette.accentFill }]} />
        ))}
      </View>
      <View style={styles.status} accessibilityLiveRegion="polite">
        {busy ? <ActivityIndicator size="small" color={palette.accent} accessibilityRole="progressbar" accessibilityLabel={t('checking', 'Checking PIN…')} />
          : !!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      </View>
      <View accessibilityLabel={t('keypad', 'PIN keypad')} style={styles.grid}>
        {KEY_ROWS.map(row => (
          <View key={row.join('')} style={styles.keyRow}>
            {row.map(digit => key(digit, () => press(digit)))}
          </View>
        ))}
        <View style={styles.keyRow}>
          <View accessible={false} style={styles.keyPlaceholder} />
          {key('0', () => press('0'))}
          {key('⌫', erase, t('delete', 'Delete last digit'))}
        </View>
      </View>
    </View>
  );
}

const makeStyles = (mode: ColorMode, compact: boolean) => {
  const p = uiPalette(mode);
  return StyleSheet.create({
    root: { alignItems: 'center', gap: compact ? uiTokens.space.sm : uiTokens.space.md, width: '100%', maxWidth: 360, alignSelf: 'center', minWidth: 0 },
    title: { color: p.text, fontSize: uiTokens.type.title, fontWeight: '700', textAlign: 'center' },
    hint: { color: p.muted, fontSize: uiTokens.type.label, lineHeight: 22, textAlign: 'center' },
    dots: { flexDirection: 'row', gap: compact ? uiTokens.space.sm : uiTokens.space.md, paddingVertical: uiTokens.space.xs },
    dot: { width: 16, height: 16, borderRadius: uiTokens.radius.circle, borderWidth: 2, borderColor: p.border },
    status: { minHeight: compact ? uiTokens.space.md : 28, justifyContent: 'center', alignItems: 'center' },
    error: { color: p.danger, fontSize: uiTokens.type.label, textAlign: 'center' },
    grid: { width: '100%', maxWidth: compact ? uiTokens.space.section * 4 : 320, alignSelf: 'center', gap: compact ? uiTokens.space.sm : uiTokens.space.md, minWidth: 0 },
    keyRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', minWidth: 0 },
    key: { width: compact ? uiTokens.control.minHeight : '30%', minWidth: 0, minHeight: compact ? uiTokens.control.minHeight : 60, paddingHorizontal: 0, paddingVertical: compact ? 0 : uiTokens.space.sm, borderRadius: compact ? uiTokens.radius.circle : uiTokens.radius.pill },
    keyPlaceholder: { width: compact ? uiTokens.control.minHeight : '30%', minWidth: 0, minHeight: compact ? uiTokens.control.minHeight : 60 },
    keyLabel: { fontSize: uiTokens.type.title, lineHeight: 30, fontWeight: '700' },
  });
};
