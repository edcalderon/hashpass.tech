jest.mock('react-native', () => ({
  ActivityIndicator: 'ActivityIndicator',
  Alert: {
    alert: jest.fn(),
  },
  Animated: {
    View: 'Animated.View',
    Text: 'Animated.Text',
    // Minimal Value/timing/parallel so components that drive JS-based entrance
    // animations (DrawerSheet) can render under Jest: values track synchronously and
    // started animations finish immediately. No native driver is ever requested.
    Value: class MockAnimatedValue {
      constructor(initial) { this.value = initial; }
      setValue(next) { this.value = next; }
      // stopAnimation reports the (already synchronous) value; callers use it to re-sync.
      stopAnimation(callback) { callback?.(this.value); return this.value; }
      interpolate({ inputRange, outputRange }) {
        const position = inputRange.indexOf(this.value);
        return position >= 0 ? outputRange[position] : outputRange[0];
      }
    },
    timing: (value, { toValue }) => ({
      start: (done) => { value.setValue(toValue); done?.({ finished: true }); },
      stop: () => {},
    }),
    parallel: (animations) => ({
      start: (done) => { for (const animation of animations) animation.start(); done?.({ finished: true }); },
      stop: () => {},
    }),
    sequence: (animations) => ({
      start: (done) => { for (const animation of animations) animation.start(); done?.({ finished: true }); },
      stop: () => {},
    }),
    // Looping decorations (status ping): run one pass, stop is a no-op.
    loop: (animation) => ({ start: () => animation.start(), stop: () => {} }),
  },
  Easing: {
    linear: (t) => t,
    ease: (t) => t,
    quad: (t) => t,
    cubic: (t) => t,
    bezier: () => (t) => t,
    in: (easing) => easing,
    out: (easing) => easing,
    inOut: (easing) => easing,
  },
  AccessibilityInfo: {
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    isReduceMotionEnabled: jest.fn(() => Promise.resolve(false)),
  },
  Appearance: {
    getColorScheme: () => 'light',
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addChangeListener: jest.fn(),
    removeChangeListener: jest.fn(),
  },
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    removeEventListener: jest.fn(),
  },
  Dimensions: {
    get: () => ({ width: 1024, height: 768, scale: 1, fontScale: 1 }),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  },
  FlatList: 'FlatList',
  Image: 'Image',
  ImageBackground: 'ImageBackground',
  Modal: 'Modal',
  KeyboardAvoidingView: 'KeyboardAvoidingView',
  LayoutAnimation: {
    configureNext: jest.fn(),
    create: jest.fn(),
    Types: {
      easeInEaseOut: 'easeInEaseOut',
      linear: 'linear',
      spring: 'spring',
    },
    Properties: {
      opacity: 'opacity',
      scaleXY: 'scaleXY',
    },
  },
  Linking: {
    openURL: jest.fn(),
  },
  Platform: {
    OS: 'web',
    select: (options) => options.web ?? options.default,
  },
  // Gesture config is surfaced as handlers so tests can drive grant/move directly.
  PanResponder: {
    create: (config) => ({
      panHandlers: { onPanResponderGrant: config.onPanResponderGrant, onPanResponderMove: config.onPanResponderMove },
    }),
  },
  Pressable: 'Pressable',
  RefreshControl: 'RefreshControl',
  SafeAreaView: 'SafeAreaView',
  ScrollView: 'ScrollView',
  StatusBar: 'StatusBar',
  StyleSheet: {
    create: (styles) => styles,
    flatten: (style) => style,
  },
  Switch: 'Switch',
  Text: 'Text',
  TextInput: 'TextInput',
  TouchableOpacity: 'TouchableOpacity',
  UIManager: {
    getViewManagerConfig: () => undefined,
  },
  View: 'View',
  useColorScheme: () => 'light',
  useWindowDimensions: () => ({ width: 1024, height: 768, scale: 1, fontScale: 1 }),
}));

// AnimationProvider (read by motion-aware components) imports native AsyncStorage at load time.
// Suites that exercise storage mock it themselves; this only keeps unrelated suites loadable.
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: jest.fn(async () => null), setItem: jest.fn(async () => undefined), removeItem: jest.fn(async () => undefined), getAllKeys: jest.fn(async () => []) },
}));

// The native Apple module reaches Expo view-manager internals while loading.
// Keep it mocked for every Jest suite so adding the iOS-only authentication
// helper cannot make unrelated web or Android tests require native bindings.
jest.mock('expo-apple-authentication', () => ({
  AppleAuthenticationScope: {
    FULL_NAME: 'FULL_NAME',
    EMAIL: 'EMAIL',
  },
  isAvailableAsync: jest.fn(async () => true),
  signInAsync: jest.fn(async () => ({ identityToken: 'apple-id-token' })),
}));

// @better-auth/expo publishes an ESM-only .mjs dependency graph. The native
// client is covered by the auth-provider tests' explicit mock; keep unrelated
// provider-selection suites from loading Expo's runtime-only implementation.
jest.mock('@better-auth/expo/client', () => ({
  expoClient: jest.fn(() => ({
    id: 'expo-client',
  })),
  getSetCookie: jest.fn((cookie, previous) => previous ?? cookie),
  storageAdapter: jest.fn(() => ({
    getItemAsync: jest.fn(async () => null),
    setItemAsync: jest.fn(async () => undefined),
  })),
}));

// Server entry (expo() plugin) is ESM-only as well; suites that import
// lib/server/better-auth only need it to be constructible.
jest.mock('@better-auth/expo', () => ({
  expo: jest.fn(() => ({ id: 'expo' })),
}));

// The email module uses S3 for asset URLs. The mobile Jest preset resolves
// AWS SDK export conditions to a native ESM entry point that Jest cannot
// parse, and unit tests must never construct a real AWS client anyway. Keep
// the transport at this boundary; tests that exercise email behavior can
// still assert their own Supabase/template work without an AWS dependency.
jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn(() => ({ send: jest.fn() })),
  PutObjectCommand: jest.fn(),
  GetObjectCommand: jest.fn(),
  HeadObjectCommand: jest.fn(),
}));
jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn(),
}));

jest.mock(
  'react-native-css-interop/src/runtime/native/appearance-observables',
  () => ({
    addChangeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeChangeListener: jest.fn(),
    removeEventListener: jest.fn(),
    resetAppearanceListeners: jest.fn(),
  }),
  { virtual: true },
);

// Reanimated's real entry point needs native module bindings that don't
// exist under jest -- useSharedValue etc. throw "is not a function" without
// mocking it. react-native-reanimated/mock.js (the package's own documented
// jest mock) was tried first, but in this installed version (~3.17.4) it
// still requires Animated.ts -> createAnimatedComponent -> the real
// NativeReanimatedModule, which throws the same way. This is a self-contained
// replacement covering only the APIs actually imported anywhere in this repo
// (see the `grep -rhoE "from ['"]react-native-reanimated['"]"` used to build
// this list) -- add to it if a new export is imported and this mock doesn't
// have it yet.
jest.mock('react-native-reanimated', () => {
  const React = require('react');

  // The real useSharedValue persists the same object across re-renders of
  // the same component (like useRef) -- only using `initial` on the first
  // call. A naive `(initial) => ({ value: initial })` mock creates a fresh
  // object every render, silently discarding whatever a previous render's
  // effect wrote to `.value` (e.g. a paused progress fraction).
  const useSharedValue = (initial) => {
    const ref = React.useRef();
    if (ref.current === undefined) ref.current = { value: initial };
    return ref.current;
  };

  // Jumps straight to toValue (no real timing driver exists under jest) and
  // does NOT invoke the completion callback. Auto-firing it synchronously
  // was tried first and is a real footgun: a hook that calls runOnJS(advance)
  // from that callback (e.g. useAutoAdvanceProgress) would have every
  // withTiming call synchronously trigger the next state change, which
  // synchronously starts the next segment's withTiming, which fires
  // immediately too -- an infinite synchronous update loop within a single
  // render for any multi-item (count > 1) case. Tests that need to assert
  // on completion-callback behavior should spy on withTiming locally and
  // invoke the captured callback themselves.
  const runAnimation = (toValue) => toValue;

  const identityEasing = (t) => t;
  const Easing = {
    linear: identityEasing,
    ease: identityEasing,
    quad: identityEasing,
    cubic: identityEasing,
    bezier: () => identityEasing,
    in: (fn) => fn,
    out: (fn) => fn,
    inOut: (fn) => fn,
  };

  const chainableEntranceExit = () => {
    const stub = {
      duration: () => stub,
      delay: () => stub,
      springify: () => stub,
      damping: () => stub,
      easing: () => stub,
      reduceMotion: () => stub,
      build: () => undefined,
    };
    return stub;
  };

  const interpolate = (value, inputRange, outputRange) => {
    if (outputRange.length === 0) return value;
    if (value <= inputRange[0]) return outputRange[0];
    if (value >= inputRange[inputRange.length - 1])
      return outputRange[outputRange.length - 1];
    for (let i = 1; i < inputRange.length; i += 1) {
      if (value <= inputRange[i]) {
        const inStart = inputRange[i - 1];
        const inEnd = inputRange[i];
        const outStart = outputRange[i - 1];
        const outEnd = outputRange[i];
        const ratio = (value - inStart) / (inEnd - inStart || 1);
        return outStart + ratio * (outEnd - outStart);
      }
    }
    return outputRange[outputRange.length - 1];
  };

  const makeAnimatedComponent = (tagName) =>
    React.forwardRef((props, ref) =>
      React.createElement(tagName, { ...props, ref }),
    );

  return {
    __esModule: true,
    default: {
      View: makeAnimatedComponent('Animated.View'),
      Text: makeAnimatedComponent('Animated.Text'),
      Image: makeAnimatedComponent('Animated.Image'),
      ScrollView: makeAnimatedComponent('Animated.ScrollView'),
      FlatList: makeAnimatedComponent('Animated.FlatList'),
      createAnimatedComponent: (Component) =>
        React.forwardRef((props, ref) =>
          React.createElement(Component, { ...props, ref }),
        ),
    },
    useSharedValue,
    useAnimatedStyle: (styleFactory) => styleFactory(),
    useAnimatedProps: (propsFactory) => propsFactory(),
    useAnimatedReaction: () => {},
    useDerivedValue: (factory) => useSharedValue(factory()),
    withTiming: runAnimation,
    withSpring: runAnimation,
    withDelay: (_delayMs, animation) => animation,
    withRepeat: (animation) => animation,
    cancelAnimation: () => {},
    runOnJS:
      (fn) =>
      (...args) =>
        fn(...args),
    runOnUI:
      (fn) =>
      (...args) =>
        fn(...args),
    interpolate,
    Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    Extrapolate: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    Easing,
    FadeIn: chainableEntranceExit(),
    FadeOut: chainableEntranceExit(),
    FadeInDown: chainableEntranceExit(),
    FadeInUp: chainableEntranceExit(),
    SlideInRight: chainableEntranceExit(),
    ReduceMotion: { System: 'system', Always: 'always', Never: 'never' },
  };
});

// ---------------------------------------------------------------------------
// Native fetch guard — mimics React Native's real fetch behavior in Jest.
//
// On web, fetch('/api/foo') resolves against document.location and works.
// On React Native, the same call throws a synchronous TypeError because
// there is no implicit base URL. Without this guard, a component that
// accidentally uses a raw relative fetch() will pass tests on the mocked
// web Platform and only crash on the real device.
//
// The correct cross-platform client is apiClient.request() from
// lib/api-client.ts. If a test fails with this error, replace the raw
// fetch() with apiClient.request() or mock it at the apiClient layer.
// ---------------------------------------------------------------------------
const _originalFetch = globalThis.fetch;
globalThis.fetch = function _guardedFetch(input, init) {
  if (typeof input === 'string' && input.startsWith('/') && !input.startsWith('//')) {
    throw new TypeError(
      `Invalid URL: "${input}" — raw relative fetch() crashes on React Native. ` +
      `Use apiClient.request() from lib/api-client.ts instead.`,
    );
  }
  return _originalFetch(input, init);
};
