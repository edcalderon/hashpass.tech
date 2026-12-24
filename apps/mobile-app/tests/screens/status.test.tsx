/// <reference types="jest" />

import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

const mockApiRequest = jest.fn();

jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn() }) }));
jest.mock('react-native-css-interop/src/runtime/native/appearance-observables', () => ({
  addChangeListener: jest.fn(),
  addEventListener: jest.fn(),
  removeChangeListener: jest.fn(),
  removeEventListener: jest.fn(),
  resetAppearanceListeners: jest.fn(),
}), { virtual: true });
jest.mock('react-native-css-interop', () => ({
  createInteropElement: jest.requireActual<typeof import('react')>('react').createElement,
}), { virtual: true });
jest.mock('../../hooks/useTheme', () => ({
  useTheme: () => ({
    isDark: false,
    colors: {
      primary: '#d93025',
      background: { default: '#f7f7f7', paper: '#ffffff' },
      divider: '#e5e7eb',
      error: { main: '#d93025' },
      text: { primary: '#111111', secondary: '#4b5563' },
    },
  }),
}));
jest.mock('../../i18n/i18n', () => ({
  useTranslation: () => ({ t: (key: string, fallback?: string) => fallback ?? key }),
}));
jest.mock('../../lib/vector-icons', () => ({ MaterialIcons: 'MaterialIcons' }));
jest.mock('../../components/LoadingScreen', () => ({ __esModule: true, default: 'LoadingScreen' }));
jest.mock('../../components/ExternalStatusPreview', () => ({
  __esModule: true,
  default: (props: { url: string }) =>
    jest.requireActual<typeof import('react')>('react').createElement('ExternalStatusPreview', props),
}));
jest.mock('../../lib/api-client', () => ({
  apiClient: { request: (...args: unknown[]) => mockApiRequest(...args) },
}));

// Mocks above must register before the screen module is loaded.
// eslint-disable-next-line import/first
import StatusPage from '../../app/status';

describe('StatusPage public status tab', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockApiRequest.mockResolvedValue({
      success: true,
      data: {
        status: 'healthy',
        timestamp: '2026-12-23T00:00:00.000Z',
        services: {
          database: { status: 'healthy', tables: {} },
          email: { status: 'not_configured', configured: false },
          api: { status: 'healthy', endpoints: {} },
        },
        checks: {
          agenda: { hasData: true, lastUpdated: null, itemCount: 1 },
          speakers: { count: 1, accessible: true },
          bookings: { count: 1, accessible: true },
          passes: { count: 1, accessible: true },
        },
      },
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('opens the branded status.hashpass.tech page from the public status tab', async () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = TestRenderer.create(<StatusPage />);
      await Promise.resolve();
    });

    const publicTab = renderer.root
      .findAllByType('Text' as any)
      .find((node) => node.props.children === 'Public Status');
    expect(publicTab?.parent?.props.onPress).toBeInstanceOf(Function);

    await act(async () => {
      publicTab?.parent?.props.onPress();
    });

    expect(renderer.root.findByType('ExternalStatusPreview' as any).props.url).toBe(
      'https://status.hashpass.tech/'
    );
    act(() => renderer.unmount());
  });
});
