import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ScrollView, Text } from 'react-native';
import { uiTokens } from '@hashpass/ui/tokens';

const mockLock = jest.fn();
const mockLoad = jest.fn();
const mockToast = jest.fn();
const mockClipboard = jest.fn(async (_value: string) => undefined);
let mockDbUserId: string | null = 'user-1';
let mockWindowDimensions = { width: 390, height: 844, scale: 1, fontScale: 1 };

jest.mock('react-native', () => {
  const actual = jest.requireActual('react-native');
  Object.defineProperty(actual, 'useWindowDimensions', { configurable: true, value: () => mockWindowDimensions });
  return actual;
});
jest.mock('expo-clipboard', () => ({ setStringAsync: (value: string) => mockClipboard(value) }));
jest.mock('@hashpass/ui/primitives', () => {
  const runtime = require('react');
  const native = require('react-native');
  const button = (props: any) => runtime.createElement(
    native.Pressable,
    { accessibilityRole: 'button', accessibilityLabel: props.label, onPress: props.onPress },
    props.label,
  );
  return {
    ActionButton: button,
    IconButton: button,
    ModalBackdrop: ({ children }: any) => runtime.createElement(native.View, null, children),
    SegmentedTabs: ({ tabs, value, onChange, accessibilityLabel }: any) => runtime.createElement(
      native.View,
      { accessibilityLabel },
      ...tabs.map((tab: any) => runtime.createElement(
        native.Pressable,
        { key: tab.id, accessibilityRole: 'tab', accessibilityLabel: tab.label, accessibilityState: { selected: value === tab.id }, onPress: () => onChange(tab.id) },
        runtime.createElement(native.Text, null, tab.label),
      )),
    ),
    Surface: ({ children, style }: any) => runtime.createElement(native.View, { style }, children),
  };
});
jest.mock('../../hooks/useAuth', () => ({ useAuth: () => ({ dbUserId: mockDbUserId }) }));
jest.mock('../../hooks/usePin', () => ({ usePin: () => ({ lock: mockLock }) }));
jest.mock('../../hooks/useTheme', () => ({ useTheme: () => ({ isDark: false }) }));
jest.mock('../../i18n/i18n', () => ({ useTranslation: () => ({ t: (_key: string, fallback: string) => fallback }) }));
jest.mock('../../contexts/ToastContext', () => ({ useToast: () => ({ showToast: mockToast }) }));
jest.mock('../../lib/vector-icons', () => ({ NativeSafeIcon: 'NativeSafeIcon' }));
jest.mock('../../lib/wallet/enrollment-client', () => ({ walletEnrollmentClient: { load: (...args: unknown[]) => mockLoad(...args) } }));
jest.mock('../../components/security/PinFlow', () => ({ mode, scope, onDone, onCancel }: any) => {
  const runtime = require('react');
  const native = require('react-native');
  return runtime.createElement(native.View, { accessibilityLabel: `PIN-${scope}-${mode}` },
    runtime.createElement(native.Pressable, { accessibilityLabel: 'Complete PIN', onPress: onDone }),
    runtime.createElement(native.Pressable, { accessibilityLabel: 'Cancel PIN', onPress: onCancel }),
  );
});
jest.mock('react-native-qrcode-svg', () => 'QRCode');
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 10, bottom: 12, left: 0, right: 0 }) }));

import DashboardWalletActionModal from '../../components/dashboard/DashboardWalletActionModal';

const copy = (view: ReactTestRenderer) => view.root.findAllByType(Text).map((node) => String(node.props.children)).join('|');
const styleObject = (style: unknown) => {
  const entries = Array.isArray(style) ? style.flat(Infinity) : [style];
  return Object.assign(
    {},
    ...entries.filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object'),
  );
};
const enrolledWallet = {
  network: 'testnet',
  ethereum: { address: 'eth-public-address' },
  bitcoin: { address: 'btc-public-address' },
  solana: { address: 'sol-public-address' },
};
const row = { scope: { ownerId: 'user-1', walletId: 'wallet-1', environment: 'development' }, state: 'registered', wallet: enrolledWallet, setupEnabled: true };

beforeEach(() => {
  mockLock.mockReset();
  mockLoad.mockReset().mockResolvedValue(row);
  mockToast.mockReset();
  mockClipboard.mockReset().mockResolvedValue(undefined);
  mockDbUserId = 'user-1';
  mockWindowDimensions = { width: 390, height: 844, scale: 1, fontScale: 1 };
});

it('requires a PIN for signing actions and clearly states that send and swap are unavailable', async () => {
  let view!: ReactTestRenderer;
  await act(async () => { view = create(<DashboardWalletActionModal action="send" onClose={jest.fn()} />); });
  const hint = view.root.findAllByType(Text).find(node => node.props.children === 'Your wallet stays protected while this dashboard remains open.')!;
  expect(styleObject(hint.props.style).fontSize).toBe(uiTokens.type.label);
  expect(styleObject(view.root.findByType(ScrollView).props.contentContainerStyle).gap).toBe(uiTokens.space.md);
  expect(view.root.findByProps({ accessibilityLabel: 'PIN-wallet:sign-light' })).toBeTruthy();
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Complete PIN' }).props.onPress(); });
  expect(copy(view)).toContain('Not available yet');
  expect(copy(view)).toContain('Sending arrives with signed transactions after the security rollout.');
  expect(mockLoad).not.toHaveBeenCalled();
  act(() => view.unmount());
  expect(mockLock).toHaveBeenCalled();
});

it('loads a receive wallet after PIN, switches networks and copies the public address', async () => {
  const onClose = jest.fn();
  let view!: ReactTestRenderer;
  await act(async () => { view = create(<DashboardWalletActionModal action="receive" onClose={onClose} />); });
  expect(view.root.findByProps({ accessibilityLabel: 'PIN-wallet:unlock-light' })).toBeTruthy();
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Complete PIN' }).props.onPress(); await Promise.resolve(); });
  expect(mockLoad).toHaveBeenCalledTimes(1);
  expect(copy(view)).toContain('eth-public-address');
  expect(copy(view)).toContain('Ethereum');
  expect(copy(view)).toContain('Testnet');
  expect(view.root.findAllByType('QRCode' as any)).toHaveLength(1);

  await act(async () => { view.root.findByProps({ accessibilityRole: 'tab', accessibilityLabel: 'Bitcoin' }).props.onPress(); });
  expect(copy(view)).toContain('btc-public-address');
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Copy address' }).props.onPress(); await Promise.resolve(); });
  expect(mockClipboard).toHaveBeenCalledWith('btc-public-address');
  expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ type: 'success', title: 'Address copied' }));
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Close' }).props.onPress(); });
  expect(onClose).toHaveBeenCalled();
  act(() => view.unmount());
});

it('shows an unavailable state with retry, and an explicit sign-in message without an account', async () => {
  mockLoad.mockRejectedValueOnce(new Error('network unavailable')).mockResolvedValueOnce(row);
  let view!: ReactTestRenderer;
  await act(async () => { view = create(<DashboardWalletActionModal action="receive" onClose={jest.fn()} />); });
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Complete PIN' }).props.onPress(); await Promise.resolve(); });
  expect(copy(view)).toContain('Wallet status unavailable. Please try again.');
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Try again' }).props.onPress(); await Promise.resolve(); });
  expect(copy(view)).toContain('eth-public-address');
  act(() => view.unmount());

  mockDbUserId = null;
  await act(async () => { view = create(<DashboardWalletActionModal action="top-up" onClose={jest.fn()} />); });
  expect(copy(view)).toContain('Sign in to use your wallet.');
  act(() => view.unmount());
});

it('explains a wallet that is enrolled or still provisioning', async () => {
  mockLoad.mockResolvedValueOnce({ ...row, state: 'provisioning', wallet: null });
  let view!: ReactTestRenderer;
  await act(async () => { view = create(<DashboardWalletActionModal action="receive" onClose={jest.fn()} />); });
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Complete PIN' }).props.onPress(); await Promise.resolve(); });
  expect(copy(view)).toContain('Wallet setup is incomplete. Keep the original device and its stored wallet. Do not create a replacement wallet.');
  act(() => view.unmount());
});

it('uses the expanded wallet action layout on larger screens', async () => {
  mockWindowDimensions = { width: 900, height: 1100, scale: 1, fontScale: 1 };
  let view!: ReactTestRenderer;
  await act(async () => { view = create(<DashboardWalletActionModal action="send" onClose={jest.fn()} />); });

  const hint = view.root.findAllByType(Text).find(node => node.props.children === 'Your wallet stays protected while this dashboard remains open.')!;
  expect(styleObject(hint.props.style).fontSize).toBe(uiTokens.type.body);
  expect(styleObject(view.root.findByType(ScrollView).props.contentContainerStyle).gap).toBe(uiTokens.space.xl);
  expect(view.root.findByProps({ accessibilityLabel: 'PIN-wallet:sign-light' })).toBeTruthy();
  expect(copy(view)).toContain('Confirm with your PIN to continue');
  act(() => view.unmount());
});
