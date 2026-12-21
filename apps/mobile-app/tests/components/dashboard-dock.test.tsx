import React from 'react';
import { act, create } from 'react-test-renderer';

const mockRouter = { navigate: jest.fn(), push: jest.fn() };
const mockScanner = { current: undefined as any };
let mockMobile = true;
let mockLoggedIn = true;
let mockPathname = '/(shared)/dashboard/events';
let mockBottomInset = 20;
let mockParsedScan: { challengeId: string } | null = { challengeId: 'challenge-1' };
const previousDockFlag = process.env.EXPO_PUBLIC_MOBILE_DASHBOARD_DOCK_ENABLED;

jest.mock('expo-router', () => ({ usePathname: () => mockPathname, useRouter: () => mockRouter }));
jest.mock('@hashpass/ui/primitives', () => {
  const runtime = require('react');
  const native = require('react-native');
  return {
    IconButton: ({ label, onPress, children }: any) => runtime.createElement(native.Pressable, { accessibilityRole: 'button', accessibilityLabel: label, onPress }, children),
    Surface: ({ children, style, accessibilityRole, accessibilityLabel }: any) => runtime.createElement(native.View, { style, accessibilityRole, accessibilityLabel }, children),
  };
});
jest.mock('../../hooks/useIsMobile', () => ({ useIsMobile: () => mockMobile }));
jest.mock('../../hooks/useAuth', () => ({ useAuth: () => ({ isLoggedIn: mockLoggedIn }) }));
jest.mock('../../hooks/useTheme', () => ({ useTheme: () => ({ isDark: false }) }));
jest.mock('../../i18n/i18n', () => ({ useTranslation: () => ({ t: (_key: string, fallback: string) => fallback }) }));
jest.mock('../../lib/vector-icons', () => ({ NativeSafeIcon: 'NativeSafeIcon' }));
jest.mock('../../lib/auth-qr', () => ({ parseAuthQrScan: () => mockParsedScan }));
jest.mock('../../components/QRScanner', () => ({ visible, onClose, onScanSuccess, onScanError, onRawScan }: any) => {
  const runtime = require('react');
  const native = require('react-native');
  mockScanner.current = { onRawScan, onClose, onScanSuccess, onScanError };
  return runtime.createElement(native.View, { accessibilityLabel: visible ? 'Scanner open' : 'Scanner closed' });
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: mockBottomInset, left: 0, right: 0 }) }));

import DashboardDock from '../../components/dashboard/DashboardDock';

beforeEach(() => {
  mockRouter.navigate.mockReset();
  mockRouter.push.mockReset();
  mockMobile = true;
  mockLoggedIn = true;
  mockPathname = '/(shared)/dashboard/events';
  mockBottomInset = 20;
  process.env.EXPO_PUBLIC_MOBILE_DASHBOARD_DOCK_ENABLED = 'true';
  mockParsedScan = { challengeId: 'challenge-1' };
  mockScanner.current = undefined;
});

afterAll(() => {
  if (previousDockFlag === undefined) delete process.env.EXPO_PUBLIC_MOBILE_DASHBOARD_DOCK_ENABLED;
  else process.env.EXPO_PUBLIC_MOBILE_DASHBOARD_DOCK_ENABLED = previousDockFlag;
});

it('shows the mobile dock with route state and primary navigation', () => {
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<DashboardDock />); });
  const dock = view.root.findByProps({ accessibilityLabel: 'Primary navigation' });
  expect(dock.props.accessibilityRole).toBe('toolbar');
  expect(dock.props.style[1]).toEqual(expect.objectContaining({ height: 104, paddingBottom: 20 }));
  expect(view.root.findByProps({ accessibilityLabel: 'Explore' }).props.accessibilityState.selected).toBe(true);
  view.root.findByProps({ accessibilityLabel: 'Explore' }).props.style({ pressed: true });
  view.root.findByProps({ accessibilityLabel: 'Explore' }).props.style({ pressed: false });
  act(() => { view.root.findByProps({ accessibilityLabel: 'Wallet' }).props.onPress(); });
  expect(mockRouter.navigate).toHaveBeenCalledWith('/(shared)/dashboard');
  act(() => { view.root.findByProps({ accessibilityLabel: 'Agents' }).props.onPress(); });
  expect(mockRouter.navigate).toHaveBeenCalledWith('/(shared)/dashboard/agents');
  act(() => view.unmount());
});

it('routes the event and profile tabs and handles a zero bottom inset', () => {
  mockPathname = '/(shared)/dashboard/profile-settings';
  mockBottomInset = 0;
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<DashboardDock />); });

  expect(view.root.findByProps({ accessibilityLabel: 'Profile' }).props.accessibilityState.selected).toBe(true);
  act(() => view.root.findByProps({ accessibilityLabel: 'Explore' }).props.onPress());
  act(() => view.root.findByProps({ accessibilityLabel: 'Profile' }).props.onPress());
  expect(mockRouter.navigate).toHaveBeenNthCalledWith(1, '/(shared)/dashboard/events');
  expect(mockRouter.navigate).toHaveBeenNthCalledWith(2, '/(shared)/dashboard/profile');

  mockPathname = '/(shared)/dashboard/wallet';
  act(() => view.update(<DashboardDock />));
  expect(view.root.findByProps({ accessibilityLabel: 'Wallet' }).props.accessibilityState.selected).toBe(true);
  act(() => view.unmount());
});

it('opens the scanner and routes valid auth QR challenges', async () => {
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<DashboardDock />); });
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Scan QR' }).props.onPress(); });
  expect(view.root.findByProps({ accessibilityLabel: 'Scanner open' })).toBeTruthy();
  act(() => mockScanner.current.onScanError(new Error('camera warning')));
  act(() => mockScanner.current.onClose());
  expect(() => view.root.findByProps({ accessibilityLabel: 'Scanner open' })).toThrow();
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Scan QR' }).props.onPress(); });
  act(() => mockScanner.current.onScanSuccess());
  expect(() => view.root.findByProps({ accessibilityLabel: 'Scanner open' })).toThrow();
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Scan QR' }).props.onPress(); });
  let result: unknown;
  await act(async () => { result = await mockScanner.current.onRawScan('https://hashpass.test/auth/challenge'); });
  expect(result).toBe(true);
  expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/(shared)/dashboard/auth-qr-approve', params: { challengeId: 'challenge-1' } });
  expect(() => view.root.findByProps({ accessibilityLabel: 'Scanner open' })).toThrow();
  act(() => view.unmount());
});

it('does not render for desktop or signed-out users and ignores unsupported QR values', async () => {
  mockMobile = false;
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<DashboardDock />); });
  expect(view.toJSON()).toBeNull();
  act(() => view.unmount());
  mockMobile = true;
  mockLoggedIn = false;
  act(() => { view = create(<DashboardDock />); });
  expect(view.toJSON()).toBeNull();
  act(() => view.unmount());

  mockLoggedIn = true;
  act(() => { view = create(<DashboardDock />); });
  await act(async () => { view.root.findByProps({ accessibilityLabel: 'Scan QR' }).props.onPress(); });
  mockParsedScan = null;
  let result: unknown;
  await act(async () => { result = await mockScanner.current.onRawScan('not-an-auth-qr'); });
  expect(result).toBe(false);
  expect(mockRouter.push).not.toHaveBeenCalled();
  act(() => view.unmount());
});

it('stays hidden when the opt-in mobile dock flag is off', () => {
  process.env.EXPO_PUBLIC_MOBILE_DASHBOARD_DOCK_ENABLED = 'false';
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<DashboardDock />); });
  expect(view.toJSON()).toBeNull();
  act(() => view.unmount());
});
