/// <reference types="jest" />

jest.mock('react-native', () => ({
  ActivityIndicator: 'ActivityIndicator',
  AccessibilityInfo: {
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    isReduceMotionEnabled: jest.fn(() => Promise.resolve(false)),
  },
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    removeEventListener: jest.fn(),
  },
  Dimensions: {
    get: jest.fn(() => ({ width: 1024, height: 768, scale: 1, fontScale: 1 })),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    removeEventListener: jest.fn(),
  },
  I18nManager: {
    isRTL: false,
  },
  Linking: {
    openURL: jest.fn(),
  },
  PixelRatio: {
    get: () => 1,
  },
  Platform: {
    OS: 'web',
    select: (options: Record<string, unknown>) => options.web ?? options.default,
  },
  Appearance: {
    getColorScheme: () => 'light',
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addChangeListener: jest.fn(),
    removeChangeListener: jest.fn(),
  },
  StyleSheet: {
    create: (styles: any) => styles,
  },
  Text: 'Text',
  TouchableOpacity: 'TouchableOpacity',
  View: 'View',
}));

jest.mock('../../hooks/useTheme', () => ({
  useTheme: () => ({
    colors: {
      primary: '#d93025',
      background: {
        paper: '#ffffff',
        default: '#f7f7f7',
      },
      divider: '#e5e7eb',
      text: {
        primary: '#111111',
        secondary: '#4b5563',
      },
    },
  }),
}));

jest.mock('../../lib/vector-icons', () => ({
  MaterialIcons: 'MaterialIcons',
}));

describe('ExternalStatusPreview.web', () => {
  it('renders the branded public status link without embedding a cross-origin page', () => {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const ExternalStatusPreview = require('../../components/ExternalStatusPreview.web').default;

    const view = ExternalStatusPreview({ url: 'https://status.hashpass.tech/' });
    const rendered = JSON.stringify(view);

    expect(rendered).toContain('status.hashpass.tech');
    expect(rendered).not.toContain('iframe');
  });
});
