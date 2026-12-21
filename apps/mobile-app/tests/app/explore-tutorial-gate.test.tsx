/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports */

/**
 * Regression coverage for the post-auth dashboard freeze: the Copilot
 * compatibility layer is deliberately disabled, so the Explore screen must
 * not perform any tutorial work even if the signed-in user's preferences say
 * a tutorial should begin. Keeping this as a component-level test protects
 * the early returns in the screen effects rather than only testing the shim.
 */

const shouldShowTutorial = jest.fn(() => true);
const copilotEvents = {
  on: jest.fn(),
  off: jest.fn(),
  emit: jest.fn(),
};
const runAfterInteractions = jest.fn();

const noEventTheme = {
  warning: {
    dark: "#b45309",
  },
  background: {
    default: "#ffffff",
    paper: "#ffffff",
  },
  text: {
    primary: "#111827",
    secondary: "#4b5563",
  },
};

function loadExploreScreen(availableEvents: Record<string, unknown>[] = []) {
  let React: typeof import("react");
  let TestRenderer: typeof import("react-test-renderer");
  let ExploreScreen: React.ComponentType;

  jest.isolateModules(() => {
    jest.resetModules();

    jest.doMock("react-native", () => ({
      ActivityIndicator: "ActivityIndicator",
      AccessibilityInfo: {
        addEventListener: jest.fn(),
        isReduceMotionEnabled: () => Promise.resolve(false),
      },
      Appearance: {
        getColorScheme: () => "light",
        addChangeListener: jest.fn(),
      },
      AppState: {
        currentState: "active",
        addEventListener: jest.fn(() => ({ remove: jest.fn() })),
      },
      Animated: {
        event: jest.fn(() => jest.fn()),
        ScrollView: "Animated.ScrollView",
      },
      Image: "Image",
      InteractionManager: {
        runAfterInteractions,
      },
      Modal: "Modal",
      Platform: {
        OS: "web",
      },
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      StatusBar: {
        currentHeight: 0,
      },
      StyleSheet: {
        create: (styles: unknown) => styles,
      },
      Text: "Text",
      TextInput: "TextInput",
      TouchableOpacity: "TouchableOpacity",
      View: "View",
      useWindowDimensions: () => ({ width: 1024, height: 768 }),
    }));

    jest.doMock(
      "react-native-css-interop/src/runtime/native/appearance-observables",
      () => ({
        addChangeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeChangeListener: jest.fn(),
        removeEventListener: jest.fn(),
        resetAppearanceListeners: jest.fn(),
      }),
      { virtual: true },
    );
    // The screen uses the nativewind automatic JSX runtime. This unit test
    // renders only the screen's no-event branch, so React's plain runtime is
    // sufficient and avoids initializing native style observables.
    jest.doMock("react-native-css-interop/jsx-runtime", () =>
      require("react/jsx-runtime"),
    );

    // react-native-reanimated is mocked globally in jest.setup.cjs (covers
    // useSharedValue, withTiming, etc. needed by Explorer's
    // useAutoAdvanceProgress hero slider); no per-file override needed here.
    jest.doMock("react-native-safe-area-context", () => ({
      useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    }));

    jest.doMock("expo-constants", () => ({
      __esModule: true,
      default: {
        expoConfig: {
          extra: {},
        },
      },
    }));
    jest.doMock("expo-localization", () => ({
      getLocales: () => [{ languageCode: "en" }],
    }));

    jest.doMock("expo-router", () => ({
      useLocalSearchParams: () => ({}),
      useRouter: () => ({ push: jest.fn() }),
    }));
    jest.doMock("@lingui/macro", () => ({
      t: ({ message }: { message: string }) => message,
    }));
    jest.doMock("@lingui/core", () => ({
      _: (descriptor: string | { message: string }) =>
        typeof descriptor === "string" ? descriptor : descriptor.message,
      i18n: {
        locale: "en",
        setMessagesCompiler: jest.fn(),
        load: jest.fn(),
        activate: jest.fn(),
        _: (descriptor: string | { message: string }) =>
          typeof descriptor === "string" ? descriptor : descriptor.message,
      },
    }));
    jest.doMock("../../i18n/i18n", () => ({
      useTranslation: () => ({
        t: (
          key: string,
          fallbackOrParams?: string | Record<string, unknown>,
          maybeParams?: Record<string, unknown>,
        ) => {
          const fallback =
            typeof fallbackOrParams === "string" ? fallbackOrParams : key;
          const params =
            typeof fallbackOrParams === "string"
              ? maybeParams
              : fallbackOrParams;
          return fallback.replace(/\{(\w+)\}/g, (_, name) =>
            String(params?.[name] ?? `{${name}}`),
          );
        },
      }),
    }));
    jest.doMock("@contexts/ScrollContext", () => ({
      useScroll: () => ({ scrollY: {}, headerHeight: 0 }),
    }));
    jest.doMock("@contexts/EventContext", () => ({
      useEvent: () => ({ event: null }),
    }));
    jest.doMock("../../hooks/useTheme", () => ({
      useTheme: () => ({ isDark: false, colors: noEventTheme }),
    }));
    jest.doMock("expo-video", () => ({ VideoView: "VideoView", useVideoPlayer: () => ({ play: jest.fn(), pause: jest.fn() }) }));
    jest.doMock("../../components/EventBannerBackgroundVideo.native", () => "EventVideo");
    jest.doMock("../../components/events/GuestExplorer", () => () => null);
    jest.doMock("../../hooks/useAuth", () => ({
      useAuth: () => ({ isLoggedIn: true, isLoading: false }),
    }));
    jest.doMock("../../hooks/useTutorialPreferences", () => ({
      useTutorialPreferences: () => ({
        shouldShowTutorial,
        markTutorialCompleted: jest.fn(),
        updateTutorialStep: jest.fn(),
        isReady: true,
        mainTutorialCompleted: false,
        mainTutorialProgress: null,
      }),
    }));
    jest.doMock("../../hooks/useHorizontalScrollArrows", () => ({
      useHorizontalScrollArrows: () => ({}),
    }));
    jest.doMock("../../lib/event-detector", () => ({
      getAvailableEvents: () => availableEvents,
      getCurrentEvent: (eventId?: string) =>
        availableEvents.find((event) => event.id === eventId) || null,
      getEventQuickAccessItems: () => [],
      isMainBranch: false,
      shouldShowEventSelector: () => false,
    }));
    jest.doMock("../../providers/DiscoveryScopeProvider", () => ({
      useDiscoveryScope: () => ({
        showAllTenants: false,
        setShowAllTenants: jest.fn(),
        isEditable: true,
        isReady: true,
      }),
    }));
    jest.doMock("../../lib/event-branding", () => ({
      getSelectEventCardWatermark: () => 1,
      resolveEventImageSource: () => undefined,
    }));
    jest.doMock("../../lib/vector-icons", () => ({
      MaterialIcons: "MaterialIcons",
      NativeSafeIcon: "NativeSafeIcon",
    }));
    jest.doMock("@lib/copilot-shim", () => ({
      COPILOT_TUTORIALS_ENABLED: false,
      CopilotStep: ({ children }: { children: React.ReactNode }) => children,
      walkthroughable: (Component: React.ComponentType) => Component,
      useCopilot: () => ({
        start: jest.fn(() => false),
        copilotEvents,
      }),
    }));
    jest.doMock("../../components/EventBanner", () => "EventBanner");
    jest.doMock(
      "../../components/EventBannerBackgroundVideo",
      () => "EventBannerBackgroundVideo",
    );
    jest.doMock("../../components/PassesDisplay", () => "PassesDisplay");
    jest.doMock("../../lib/event-chat", () => ({
      getEventChatAvatarUrl: ({ senderId }: { senderId?: string }) =>
        `avatar:${senderId || "member"}`,
      loadEventChatPresence: jest.fn(async () => ({
        peopleCount: 0,
        avatarUrls: [],
      })),
    }));

    React = require("react");
    TestRenderer = require("react-test-renderer");
    ExploreScreen = require("../../app/(shared)/dashboard/explore").default;
  });

  return {
    React: React!,
    TestRenderer: TestRenderer!,
    ExploreScreen: ExploreScreen!,
  };
}

describe("ExploreScreen disabled tutorial gate", () => {
  beforeEach(() => {
    shouldShowTutorial.mockClear();
    copilotEvents.on.mockClear();
    copilotEvents.off.mockClear();
    runAfterInteractions.mockClear();
  });

  it("does no tutorial work for a ready, logged-in user whose tutorial should start", async () => {
    const { React, TestRenderer, ExploreScreen } = loadExploreScreen();
    let renderer: import("react-test-renderer").ReactTestRenderer;

    await TestRenderer.act(async () => {
      renderer = TestRenderer.create(React.createElement(ExploreScreen));
    });

    expect(shouldShowTutorial).not.toHaveBeenCalled();
    expect(copilotEvents.on).not.toHaveBeenCalled();
    expect(copilotEvents.off).not.toHaveBeenCalled();
    expect(runAfterInteractions).not.toHaveBeenCalled();

    await TestRenderer.act(async () => {
      renderer!.unmount();
    });
  });

  it("shows the world event count and accessible filter control", async () => {
    const { React, TestRenderer, ExploreScreen } = loadExploreScreen([
      {
        id: "chile2026",
        title: "BSL Chile 2026",
        subtitle: "Santiago, Chile",
        color: "#FF5B5B",
      },
    ]);
    let renderer: import("react-test-renderer").ReactTestRenderer;

    await TestRenderer.act(async () => {
      renderer = TestRenderer.create(React.createElement(ExploreScreen));
    });

    const rendered = JSON.stringify(renderer!.toJSON());
    expect(rendered).toContain("Showing");
    expect(rendered).toContain("the world");
    expect(rendered).toContain("Open filters");
    expect(rendered).not.toMatch(/Sorted by date/i);

    await TestRenderer.act(async () => {
      renderer!.unmount();
    });
  });

  it("shows reloading feedback and event skeletons while refreshing the catalogue", async () => {
    jest.useFakeTimers();
    try {
      const events = [
        {
          id: "chile2026",
          title: "BSL Chile 2026",
          subtitle: "Santiago, Chile",
          color: "#FF5B5B",
          eventStartDate: "2026-11-05T09:00:00-05:00",
        },
      ];
      const { React, TestRenderer, ExploreScreen } = loadExploreScreen(events);
      let renderer: import("react-test-renderer").ReactTestRenderer;

      await TestRenderer.act(async () => {
        renderer = TestRenderer.create(React.createElement(ExploreScreen));
      });

      const reloadButton = renderer!.root
        .findAll((node) => node.props.testID === "explorer-reload")
        .find((node) => node.props.accessibilityLabel === "Reload");
      expect(reloadButton).toBeTruthy();

      await TestRenderer.act(async () => {
        reloadButton!.props.onPress();
        await Promise.resolve();
      });

      expect(
        renderer!.root.findByProps({ accessibilityLabel: "Reloading events…" }),
      ).toBeTruthy();
      expect(
        renderer!.root.findByProps({ accessibilityLabel: "Loading events" }),
      ).toBeTruthy();

      await TestRenderer.act(async () => {
        jest.advanceTimersByTime(350);
        await Promise.resolve();
      });

      expect(
        renderer!.root.findAllByProps({ accessibilityLabel: "Loading events" }),
      ).toHaveLength(0);
      await TestRenderer.act(async () => {
        renderer!.unmount();
      });
    } finally {
      jest.useRealTimers();
    }
  });
});
