import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

const mockNavigate = jest.fn();
const mockPush = jest.fn();
let mockEvent: any = null;

jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: mockNavigate, push: mockPush }) }));
jest.mock('@hashpass/ui/primitives', () => {
  const runtime = require('react');
  const native = require('react-native');
  return {
    ActionButton: ({ label, onPress }: any) => runtime.createElement(native.Pressable, { accessibilityRole: 'button', accessibilityLabel: label, onPress }, label),
    Surface: ({ children, style }: any) => runtime.createElement(native.View, { style }, children),
  };
});
jest.mock('../../components/dashboard/DashboardDock', () => () => 'DashboardDock');
jest.mock('../../contexts/EventContext', () => ({ useEvent: () => ({ event: mockEvent }) }));
jest.mock('../../hooks/useIsMobile', () => ({ useIsMobile: () => true }));
jest.mock('../../hooks/useTheme', () => ({ useTheme: () => ({ isDark: false }) }));
jest.mock('../../hooks/useDashboardPageLayout', () => ({ useDashboardPageLayout: () => ({ topInset: 0, bottomInset: 10, column: {} }) }));
jest.mock('../../i18n/i18n', () => ({ useTranslation: () => ({ t: (_key: string, fallback: string) => fallback }) }));
jest.mock('../../lib/vector-icons', () => ({ NativeSafeIcon: 'NativeSafeIcon' }));
jest.mock('../../app/(shared)/dashboard/explore', () => ({ __esModule: true, default: () => 'ExploreScreen' }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 18, left: 0, right: 0 }) }));

import AgentsScreen from '../../app/(shared)/dashboard/agents';
import EventsScreen from '../../app/(shared)/dashboard/events';

const text = (view: ReturnType<typeof create>) => view.root.findAllByType(Text).map((node) => String(node.props.children)).join('|');

beforeEach(() => {
  mockNavigate.mockReset();
  mockPush.mockReset();
  mockEvent = null;
});

it('mounts the current event explorer and mobile dock on Events', () => {
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<EventsScreen />); });
  expect(view.toJSON()).toBeTruthy();
  act(() => view.unmount());
});

it('shows an explicit empty agents state and routes to events when no event is selected', () => {
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<AgentsScreen />); });
  expect(text(view)).toContain('No agents to display');
  expect(text(view)).toContain('Agents available to this workspace will appear here.');
  act(() => { view.root.findByProps({ accessibilityLabel: 'Browse events' }).props.onPress(); });
  expect(mockNavigate).toHaveBeenCalledWith('/(shared)/dashboard/events');
  act(() => view.unmount());
});

it('opens the event room for the selected event', () => {
  mockEvent = { id: 'event-1', title: 'CBWeek' };
  let view!: ReturnType<typeof create>;
  act(() => { view = create(<AgentsScreen />); });
  act(() => { view.root.findByProps({ accessibilityLabel: 'Open event room' }).props.onPress(); });
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/(shared)/dashboard/event-chat', params: { eventId: 'event-1' } });
  act(() => view.unmount());
});
