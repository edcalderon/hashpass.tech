import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Text } from 'react-native';

const mockRouter = { navigate: jest.fn(), push: jest.fn(), replace: jest.fn(), back: jest.fn() };
const mockToast = jest.fn();
const mockLoadSource = jest.fn();
const mockFetchSnapshot = jest.fn();
let mockPasses: any[] = [];
let mockPassesDisplayProps: any;
let mockIsMobile = false;
let mockSource: any;
let mockUser: any;
let mockDbUserId: string | null;

jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => undefined) }));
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
    Badge: ({ children }: any) => runtime.createElement(native.View, null, children),
    IconButton: button,
    SegmentedTabs: ({ tabs, value, onChange }: any) => runtime.createElement(
      native.View,
      null,
      ...tabs.map((tab: any) => runtime.createElement(
        native.Pressable,
        { key: tab.id, accessibilityRole: 'tab', accessibilityLabel: tab.label, accessibilityState: { selected: value === tab.id }, onPress: () => onChange(tab.id) },
        runtime.createElement(native.Text, null, tab.label),
      )),
    ),
    Surface: ({ children, style }: any) => runtime.createElement(native.View, { style }, children),
  };
});
jest.mock('../../components/PassesDisplay', () => {
  const runtime = require('react');
  return {
    __esModule: true,
    default: (props: any) => {
      mockPassesDisplayProps = props;
      runtime.useEffect(() => {
        props.onPassesLoadingChange?.(false);
        props.onPassesLoaded?.(mockPasses);
      }, []);
      return runtime.createElement('PassesDisplay');
    },
  };
});
jest.mock('../../components/dashboard/DashboardDock', () => () => null);
jest.mock('../../components/dashboard/DashboardWalletActionModal', () => ({ action, onClose }: any) => {
  const runtime = require('react');
  const native = require('react-native');
  return runtime.createElement(native.Pressable, { accessibilityLabel: 'Wallet action modal', onPress: onClose }, `Modal-${action}`);
});
jest.mock('../../contexts/EventContext', () => ({ useEvent: () => ({ event: { title: 'Colombia Blockchain Week' } }) }));
jest.mock('../../hooks/useIsMobile', () => ({ useIsMobile: () => mockIsMobile }));
jest.mock('../../hooks/useTheme', () => ({ useTheme: () => ({ isDark: false }) }));
jest.mock('../../hooks/useDashboardPageLayout', () => ({ useDashboardPageLayout: () => ({ topInset: 0, bottomInset: 20, column: {} }) }));
jest.mock('../../hooks/useMotionAllowed', () => ({ useMotionAllowed: () => false }));
jest.mock('../../i18n/i18n', () => ({ useTranslation: () => ({ t: (_key: string, fallback: string) => fallback }) }));
jest.mock('../../lib/vector-icons', () => ({ NativeSafeIcon: 'NativeSafeIcon' }));
jest.mock('../../hooks/useAuth', () => ({ useAuth: () => ({ user: mockUser, dbUserId: mockDbUserId, isLoading: false }) }));
jest.mock('../../contexts/ToastContext', () => ({ useToast: () => ({ showToast: mockToast }) }));
jest.mock('../../lib/wallet/enrollment-client', () => ({ walletEnrollmentClient: { loadPublicBalanceSource: (...args: unknown[]) => mockLoadSource(...args) } }));
jest.mock('../../lib/wallet/balance-client', () => ({ fetchWalletBalanceSnapshot: (...args: unknown[]) => mockFetchSnapshot(...args) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 12, left: 0, right: 0 }) }));

import DashboardHomeScreen from '../../app/(shared)/dashboard/index';

const screenText = (view: ReactTestRenderer) => view.root.findAllByType(Text).map((node) => String(node.props.children)).join('|');
const wallet = {
  network: 'mainnet',
  ethereum: { address: '0x1234567890abcdef1234567890abcdef12345678' },
  bitcoin: { address: 'bc1qexample' },
  solana: { address: 'So11111111111111111111111111111111111111112' },
};

beforeEach(() => {
  mockRouter.navigate.mockReset();
  mockRouter.push.mockReset();
  mockToast.mockReset();
  mockLoadSource.mockReset().mockResolvedValue({ state: 'registered', wallet });
  mockFetchSnapshot.mockReset().mockResolvedValue({ totals: { USD: 1248.5 } });
  mockPasses = [{ pass_id: 'pass-1', pass_type: 'business', status: 'active', event_name: 'CBWeek', event_date_label: 'Dec 22' }];
  mockPassesDisplayProps = undefined;
  mockIsMobile = false;
  mockSource = { state: 'registered', wallet };
  mockUser = { id: 'user-1' };
  mockDbUserId = 'db-user-1';
});

it('shows live balance, pass summary and routes dashboard actions without losing the dashboard', async () => {
  mockLoadSource.mockResolvedValue(mockSource);
  let view!: ReactTestRenderer;
  await act(async () => { view = create(<DashboardHomeScreen />); await Promise.resolve(); await Promise.resolve(); });

  expect(screenText(view)).toContain('$1,248.50');
  expect(mockPassesDisplayProps.walletLayout).toBe('compact');

  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Send' }).props.onPress(); });
  expect(view.root.findByProps({ accessibilityLabel: 'Wallet action modal' }).props.children).toBe('Modal-send');
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Wallet action modal' }).props.onPress(); });
  expect(() => view.root.findByProps({ accessibilityLabel: 'Wallet action modal' })).toThrow();

  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Hide balance' }).props.onPress(); });
  expect(screenText(view)).toContain('••••••');
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Show balance' }).props.onPress(); });
  expect(screenText(view)).toContain('$1,248.50');
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Copy wallet address' }).props.onPress(); await Promise.resolve(); });
  expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ type: 'success', title: 'Wallet address copied' }));

  await act(async () => { view.root.findByProps({ accessibilityRole: 'tab', accessibilityLabel: 'Passes' }).props.onPress(); });
  expect(screenText(view)).toContain('1 pass');
  expect(screenText(view)).toContain('CBWeek');
  const allPasses = view.root.findAllByType(Text).find((node) => node.props.children === 'All passes');
  await act(async () => { allPasses?.parent?.props.onPress(); });
  expect(mockRouter.navigate).toHaveBeenCalledWith({ pathname: '/(shared)/dashboard/wallet', params: { section: 'passes' } });
  act(() => view.unmount());
});

it('shows honest unavailable states and routes the event and agent shortcuts', async () => {
  mockUser = null;
  mockDbUserId = null;
  mockPasses = [];
  let view!: ReactTestRenderer;
  await act(async () => { view = create(<DashboardHomeScreen />); await Promise.resolve(); });
  expect(screenText(view)).toContain('Live balance is temporarily unavailable');
  expect(mockLoadSource).not.toHaveBeenCalled();

  await act(async () => { view.root.findByProps({ accessibilityRole: 'tab', accessibilityLabel: 'Passes' }).props.onPress(); });
  expect(screenText(view)).toContain('No event passes yet');
  const eventShortcut = view.root.findAll((node) => node.props.accessibilityRole === 'link' && typeof node.props.onPress === 'function')
    .find((node) => node.findAllByType(Text).some((textNode) => textNode.props.children === 'Explore events'));
  const agentShortcut = view.root.findAll((node) => node.props.accessibilityRole === 'link' && typeof node.props.onPress === 'function')
    .find((node) => node.findAllByType(Text).some((textNode) => textNode.props.children === 'Ask your agents'));
  await act(async () => { eventShortcut?.props.onPress(); agentShortcut?.props.onPress(); });
  expect(mockRouter.navigate).toHaveBeenCalledWith('/(shared)/dashboard/events');
  expect(mockRouter.navigate).toHaveBeenCalledWith('/(shared)/dashboard/agents');
  act(() => view.unmount());
});
