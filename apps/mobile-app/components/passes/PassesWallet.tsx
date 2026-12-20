import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { MaterialIcons, NativeSafeIcon } from "../../lib/vector-icons";
import { Badge, IconButton, Surface } from "@hashpass/ui/primitives";
import { uiTokens, withAlpha } from "@hashpass/ui/tokens";
import { useTheme } from "../../hooks/useTheme";
import { useAuth } from "../../hooks/useAuth";
import { useTranslation } from "../../i18n/i18n";
import {
  normalizeBusinessInviteCode,
  passSystemService,
  type PassInfo,
} from "../../lib/pass-system";
import {
  buildWalletPasses,
  countWalletPasses,
  filterWalletPasses,
  filterWalletPassesForExplorer,
  MAX_VISIBLE_STACK,
  type PassTimelineFilter,
  type PassTypeFilter,
  type WalletPass,
} from "../../lib/pass-wallet";
import { getSelectEventCardWatermark } from "../../lib/event-branding";
import UnifiedSearchAndFilter from "../UnifiedSearchAndFilter";
import PassWalletCard, {
  PASS_CARD_HEIGHT,
  PASS_CARD_WIDTH,
} from "./PassWalletCard";
import BusinessInviteRequestModal, {
  type BusinessInviteRequestDialogStatus,
} from "./BusinessInviteRequestModal";

interface PassesWalletProps {
  /**
   * Restrict the wallet to specific events. Omit (the default) to show every
   * pass the signed-in user holds -- which is the point of the wallet: a BSL
   * attendee holds passes for several tour stops, and the main-tenant
   * explorer previously showed "No passes found" purely because it scoped the
   * lookup to the tenant's own placeholder event.
   */
  eventIds?: string[];
  refreshTrigger?: number;
  onPassesLoaded?: (passes: PassInfo[]) => void;
  onPassesLoadingChange?: (isLoading: boolean) => void;
  layout?: "stacked" | "plain" | "compact";
  /**
   * Explorer can provide its single discovery query and event-filter scope so
   * passes never grow a competing search/filter surface below the catalogue.
   */
  explorerFilters?: {
    query?: string;
    eventIds?: string[];
    timeline?: PassTimelineFilter;
    passType?: PassTypeFilter;
  };
  hideWalletControls?: boolean;
  /** Explorer places this action next to its section title. */
  hideWalletReload?: boolean;
  /** Provided only by the authenticated invitation route after sign-in. */
  businessInviteCode?: string;
}

// How far each card behind the front one peeks out to the right, and how much
// it shrinks. These two numbers set the deck's fixed footprint, which is the
// point of the stack: the section occupies the same space whether you hold one
// pass or ten, so the explore screen never grows an unbounded scroll of
// tickets.
//
// Note the two work against each other: scaling shrinks a card toward its
// centre, pulling its right edge back in by roughly (step * width / 2). At
// 340px wide that's ~7px per step, so the offset has to clear it for the card
// behind to peek out at all.
const STACK_OFFSET_X = 26;
const STACK_SCALE_STEP = 0.04;
// The API client already owns the network abort. This guard only protects the
// wallet from a stalled native auth/session hand-off, which can take longer
// than a web request immediately after the app resumes.
const PASS_LOAD_ATTEMPT_TIMEOUT_MS = 15_000;
const PASS_LOAD_ATTEMPTS = 2;
// A flat "loading… this should only take a moment" for up to
// PASS_LOAD_ATTEMPT_TIMEOUT_MS * PASS_LOAD_ATTEMPTS (30s) reads as a stuck or
// broken screen once the wait runs past what the copy promised — this is the
// gap between "not actually hung" (the timeout/retry logic already handles
// that) and "looks hung to the person watching it". Staged copy narrates
// what's actually happening instead of leaving the same static message up
// for the whole window.
const PASS_LOAD_SLOW_HINT_MS = 6_000;
const RESTORABLE_BSL_EVENT_IDS = ["chile2026", "colombia2026"] as const;

type PassLoadStage = "connecting" | "slow" | "retrying";

function PassCardsSkeleton({
  colors,
  layout,
  label,
}: {
  colors: any;
  layout: "stacked" | "plain";
  label: string;
}) {
  const pulse = useSharedValue(0.45);

  useEffect(() => {
    pulse.value = withTiming(0.9, { duration: 700 });
  }, [pulse]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));
  const cardWidth = layout === "plain" ? PASS_CARD_WIDTH : PASS_CARD_WIDTH - 12;

  return (
    <View
      accessibilityLabel="Refreshing passes"
      style={{
        alignItems: "center",
        height: PASS_CARD_HEIGHT,
        justifyContent: "center",
        paddingHorizontal: 12,
      }}
    >
      <Animated.View
        style={[
          style,
          {
            backgroundColor: colors.background.paper,
            borderColor: colors.divider,
            borderRadius: 20,
            borderWidth: 1,
            height: PASS_CARD_HEIGHT - 18,
            overflow: "hidden",
            width: cardWidth,
          },
        ]}
      >
        <View
          style={{
            backgroundColor: colors.divider,
            height: 62,
            margin: 16,
            borderRadius: 10,
          }}
        />
        <View
          style={{
            backgroundColor: colors.divider,
            height: 150,
            marginHorizontal: 16,
            borderRadius: 10,
          }}
        />
        <View style={{ flexDirection: "row", gap: 12, margin: 16 }}>
          <View
            style={{
              backgroundColor: colors.divider,
              flex: 1,
              height: 48,
              borderRadius: 8,
            }}
          />
          <View
            style={{
              backgroundColor: colors.divider,
              flex: 1,
              height: 48,
              borderRadius: 8,
            }}
          />
        </View>
        <View
          style={{
            alignItems: "center",
            bottom: 0,
            justifyContent: "center",
            left: 0,
            position: "absolute",
            right: 0,
            top: 0,
          }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <Text
            style={{
              color: colors.text.primary,
              fontSize: 13,
              fontWeight: "700",
              marginTop: 10,
            }}
          >
            {label}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const PassesWallet: React.FC<PassesWalletProps> = ({
  eventIds,
  refreshTrigger,
  onPassesLoaded,
  onPassesLoadingChange,
  layout = "stacked",
  explorerFilters,
  hideWalletControls = false,
  hideWalletReload = false,
  businessInviteCode,
}) => {
  const { colors, isDark } = useTheme();
  const { dbUserId, retryDatabaseSession } = useAuth();
  const { t } = useTranslation("passes");
  const { width: windowWidth } = useWindowDimensions();
  const router = useRouter();

  const [passes, setPasses] = useState<PassInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const [loadStage, setLoadStage] = useState<PassLoadStage>("connecting");
  const [retryNonce, setRetryNonce] = useState(0);
  const [restoringIncludedPasses, setRestoringIncludedPasses] = useState(false);
  const [claimModalVisible, setClaimModalVisible] = useState(false);
  const [claimCode, setClaimCode] = useState("");
  const [claimingPass, setClaimingPass] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [businessInviteRequestStatus, setBusinessInviteRequestStatus] =
    useState<BusinessInviteRequestDialogStatus | null>(null);
  const [filteredPasses, setFilteredPasses] = useState<WalletPass[]>([]);
  // UnifiedSearchAndFilter reports its result in an effect, so filteredPasses
  // is legitimately empty for one frame after mount. Without this flag that
  // frame renders "No passes match your filters" at someone who hasn't
  // filtered anything.
  const [hasFilterResult, setHasFilterResult] = useState(false);
  // Which card the user pulled to the front. Stored as an id rather than a
  // reordered array so it stays correct when filtering changes the set.
  const [frontId, setFrontId] = useState<string | null>(null);

  const eventIdsKey = eventIds?.join(",");

  useEffect(() => {
    onPassesLoadingChange?.(loading || isRefreshing);
  }, [isRefreshing, loading, onPassesLoadingChange]);

  useEffect(() => {
    let active = true;
    let identityTimeout: ReturnType<typeof setTimeout> | undefined;
    let identitySlowHint: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      setLoadError(false);
      setLoadTimedOut(false);
      setLoadStage("connecting");
      if (!dbUserId) {
        // No Supabase identity yet (the Better Auth -> Supabase bridge may
        // still be in flight right after sign-in). Stay in the loading state
        // rather than flashing "no passes" at someone who has them.
        setPasses([]);
        setIsRefreshing(false);
        setLoading(true);
        identitySlowHint = setTimeout(() => {
          if (active) setLoadStage("slow");
        }, PASS_LOAD_SLOW_HINT_MS);
        identityTimeout = setTimeout(() => {
          if (!active) return;
          setLoading(false);
          setLoadTimedOut(true);
        }, PASS_LOAD_ATTEMPT_TIMEOUT_MS * PASS_LOAD_ATTEMPTS);
        return;
      }

      // A manual refresh should keep the wallet controls visible and replace
      // only the current card area with a skeleton. The first load still uses
      // the complete wallet skeleton because there is no pass area yet.
      const hasVisiblePasses = passes.length > 0;
      setLoading(!hasVisiblePasses);
      setIsRefreshing(hasVisiblePasses);
      try {
        const scopedIds = eventIdsKey
          ? eventIdsKey.split(",").filter(Boolean)
          : undefined;
        let lastError: unknown;
        let result: PassInfo[] | undefined;

        for (let attempt = 0; attempt < PASS_LOAD_ATTEMPTS; attempt += 1) {
          let requestTimeout: ReturnType<typeof setTimeout> | undefined;
          let slowHint: ReturnType<typeof setTimeout> | undefined;
          // Narrate the wait instead of leaving the first attempt's copy up
          // unchanged through a retry -- a silent identical screen across a
          // 15s-timeout-then-retry reads as stuck, even though it's actually
          // making progress.
          if (attempt === 0) {
            slowHint = setTimeout(() => {
              if (active) setLoadStage("slow");
            }, PASS_LOAD_SLOW_HINT_MS);
          } else if (active) {
            setLoadStage("retrying");
          }
          try {
            const request = scopedIds?.length
              ? passSystemService.getUserPassesForEvents(dbUserId, scopedIds)
              : passSystemService.getAllUserPasses(dbUserId);
            result = await Promise.race([
              request,
              new Promise<never>((_, reject) => {
                requestTimeout = setTimeout(
                  () => reject(new Error("PASS_LOAD_TIMEOUT")),
                  PASS_LOAD_ATTEMPT_TIMEOUT_MS,
                );
              }),
            ]);
            break;
          } catch (error) {
            lastError = error;
          } finally {
            if (requestTimeout) clearTimeout(requestTimeout);
            if (slowHint) clearTimeout(slowHint);
          }
        }

        if (!result) throw lastError ?? new Error("PASS_LOAD_FAILED");
        if (!active) return;
        setPasses(result);
        onPassesLoaded?.(result);
      } catch (error) {
        if (active) {
          setPasses([]);
          if (error instanceof Error && error.message === "PASS_LOAD_TIMEOUT") {
            setLoadTimedOut(true);
          } else {
            setLoadError(true);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }
    };

    load();
    return () => {
      active = false;
      if (identityTimeout) clearTimeout(identityTimeout);
      if (identitySlowHint) clearTimeout(identitySlowHint);
    };
    // onPassesLoaded is intentionally excluded: callers pass inline callbacks
    // and re-running the whole load on every parent render would thrash.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dbUserId, refreshTrigger, eventIdsKey, retryNonce]);

  const walletPasses: WalletPass[] = useMemo(
    () => buildWalletPasses(passes),
    [passes],
  );
  const counts = useMemo(() => countWalletPasses(walletPasses), [walletPasses]);
  const explorerFilteredPasses = useMemo(
    () => filterWalletPassesForExplorer(walletPasses, explorerFilters),
    [explorerFilters, walletPasses],
  );

  const handleFilteredData = useCallback((next: WalletPass[]) => {
    setFilteredPasses(next);
    setHasFilterResult(true);
    setFrontId(null);
  }, []);

  const handleSearchChange = useCallback(() => {}, []);

  const handleRetry = useCallback(() => {
    // A native Better Auth session can survive an interrupted companion
    // Supabase bridge. Retrying the wallet must retry that bridge too;
    // otherwise the button only repeats a request that cannot authenticate.
    void retryDatabaseSession?.();
    setHasFilterResult(false);
    setLoadError(false);
    setLoadTimedOut(false);
    if (passes.length > 0) setIsRefreshing(true);
    setRetryNonce((current) => current + 1);
  }, [passes.length, retryDatabaseSession]);

  const requestedBusinessInviteRef = useRef<string | null>(null);
  const requestBusinessInvite = useCallback(
    async (isActive: () => boolean = () => true) => {
      const inviteCode = normalizeBusinessInviteCode(businessInviteCode);
      if (!dbUserId || !inviteCode) return;

      const requestKey = `${dbUserId}:${inviteCode}`;
      if (requestedBusinessInviteRef.current === requestKey) return;
      requestedBusinessInviteRef.current = requestKey;

      const request = await passSystemService.requestBusinessInvite(inviteCode);
      if (!request) {
        // A failed network/session request is not a completed attempt. Clear the
        // guard so the visible retry can submit it once the bridge recovers.
        requestedBusinessInviteRef.current = null;
        if (isActive()) setBusinessInviteRequestStatus("error");
        return;
      }

      if (isActive()) {
        setBusinessInviteRequestStatus(request.status);
        if (request.status === "approved") handleRetry();
      }
    },
    [businessInviteCode, dbUserId, handleRetry],
  );

  useEffect(() => {
    const inviteCode = normalizeBusinessInviteCode(businessInviteCode);
    if (!dbUserId || !inviteCode) return;

    let active = true;
    void requestBusinessInvite(() => active);

    return () => {
      active = false;
    };
  }, [businessInviteCode, dbUserId, requestBusinessInvite, retryNonce]);

  const retryBusinessInviteRequest = useCallback(() => {
    requestedBusinessInviteRef.current = null;
    setBusinessInviteRequestStatus(null);
    handleRetry();
  }, [handleRetry]);

  const businessInviteRequestModal = (
    <BusinessInviteRequestModal
      status={businessInviteRequestStatus}
      onClose={() => setBusinessInviteRequestStatus(null)}
      onRetry={retryBusinessInviteRequest}
    />
  );

  const handleRestoreIncludedPasses =
    useCallback(async (): Promise<boolean> => {
      if (!dbUserId || restoringIncludedPasses) return false;

      setRestoringIncludedPasses(true);
      try {
        const restoredPassIds = await Promise.all(
          RESTORABLE_BSL_EVENT_IDS.map((eventId) =>
            passSystemService.createDefaultPass(dbUserId, "general", eventId),
          ),
        );
        if (restoredPassIds.some(Boolean)) {
          handleRetry();
          return true;
        } else {
          setLoadError(true);
          return false;
        }
      } finally {
        setRestoringIncludedPasses(false);
      }
    }, [dbUserId, handleRetry, restoringIncludedPasses]);

  const handleClaimPassCode = useCallback(async () => {
    if (!dbUserId || claimingPass) return;
    if (!claimCode.trim()) {
      setClaimError("Enter your pass or courtesy code.");
      return;
    }

    setClaimingPass(true);
    setClaimError(null);
    try {
      const claim = await passSystemService.claimPassByCode(
        dbUserId,
        claimCode,
      );
      if (!claim) {
        setClaimError(
          "This code is invalid, unavailable, or has already been used.",
        );
        return;
      }
      setClaimCode("");
      setClaimModalVisible(false);
      handleRetry();
    } finally {
      setClaimingPass(false);
    }
  }, [claimCode, claimingPass, dbUserId, handleRetry]);

  const customFilterLogic = useCallback(
    (
      data: WalletPass[],
      filters: { [key: string]: any },
      searchQuery: string,
    ) =>
      filterWalletPasses(data, {
        query: searchQuery,
        timeline: (filters.timeline as PassTimelineFilter) || "all",
        passType: (filters.passType as PassTypeFilter) || "all",
      }),
    [],
  );

  const filterGroups = useMemo(
    () => [
      {
        key: "timeline",
        label: t("wallet.filter.when", "When"),
        type: "single" as const,
        options: [
          {
            key: "live",
            label: t("wallet.timeline.live", "Happening now"),
            icon: "sensors",
          },
          {
            key: "upcoming",
            label: t("wallet.timeline.upcoming", "Upcoming"),
            icon: "event-available",
          },
          {
            key: "past",
            label: t("wallet.timeline.past", "Past event"),
            icon: "history",
          },
        ],
      },
      {
        key: "passType",
        label: t("wallet.filter.passType", "Pass type"),
        type: "single" as const,
        options: [
          {
            key: "general",
            label: t("type.general", "General"),
            icon: "confirmation-number",
          },
          {
            key: "business",
            label: t("type.business", "Business"),
            icon: "business-center",
          },
          { key: "vip", label: t("type.vip", "VIP"), icon: "star" },
        ],
      },
    ],
    [t],
  );

  // Fixed order the pagination row is measured against. Deliberately never
  // reordered by which card is in front -- that's what makes the active dot
  // actually move (see stableIndex below) instead of always landing on the
  // first dot, which is what happened when the indicator was derived from
  // `deck` itself.
  const stableOrder: WalletPass[] = explorerFilters
    ? explorerFilteredPasses
    : hasFilterResult
      ? filteredPasses
      : walletPasses;

  // Draw order for the stack: whichever card was last tapped sits in front,
  // everything else keeps stableOrder. Deriving this rather than storing a
  // whole array keeps it correct when filtering changes the set.
  const deck: WalletPass[] = useMemo(() => {
    if (!frontId) return stableOrder;
    const promoted = stableOrder.find((pass) => pass.id === frontId);
    if (!promoted) return stableOrder;
    return [promoted, ...stableOrder.filter((pass) => pass.id !== frontId)];
  }, [stableOrder, frontId]);

  const activeIndex = Math.max(
    0,
    stableOrder.findIndex(
      (pass) => pass.id === (frontId ?? stableOrder[0]?.id),
    ),
  );

  const goToOffset = useCallback(
    (delta: number) => {
      if (stableOrder.length < 2) return;
      const nextIndex =
        (activeIndex + delta + stableOrder.length) % stableOrder.length;
      setFrontId(stableOrder[nextIndex].id);
    },
    [activeIndex, stableOrder],
  );

  const visibleDeck = deck.slice(0, MAX_VISIBLE_STACK);
  const stackDepth = Math.max(0, visibleDeck.length - 1);
  // The peeking cards extend the deck to the right, so they have to come out
  // of the card's own width -- otherwise the stack overflows the section on a
  // narrow phone.
  const cardWidth = Math.min(
    PASS_CARD_WIDTH,
    windowWidth - 48 - stackDepth * STACK_OFFSET_X,
  );
  const deckWidth = cardWidth + stackDepth * STACK_OFFSET_X;
  const canRestoreIncludedBslPasses = layout === "plain" && Boolean(dbUserId);
  // Keep the recovery action visible even while the Better Auth -> Supabase
  // bridge is restoring. It gives the attendee an explicit next step instead
  // of silently hiding the claim flow; the dialog explains if the account is
  // still connecting and becomes usable as soon as dbUserId arrives.
  const canClaimPass = true;

  if (loading) {
    const loadingCopy =
      loadStage === "retrying"
        ? {
            label: t("loadingRetrying", "Retrying…"),
            sublabel: t(
              "loadingRetryingSubtitle",
              "The first attempt took a while — trying again now.",
            ),
          }
        : loadStage === "slow"
          ? {
              label: t("loadingSlow", "Still loading your passes…"),
              sublabel: t(
                "loadingSlowSubtitle",
                "This is taking longer than usual. Hang tight, or check your connection.",
              ),
            }
          : {
              label: t("loading", "Loading your pass information..."),
              sublabel: t("loadingSubtitle", "This should only take a moment."),
            };
    return (
      <>
        <WalletSkeleton
          colors={colors}
          label={loadingCopy.label}
          sublabel={loadingCopy.sublabel}
          compact={layout === "compact"}
        />
        {businessInviteRequestModal}
      </>
    );
  }

  // Nothing at all — distinct from "your filters matched nothing", which is a
  // recoverable state and shouldn't suggest contacting support.
  if (!walletPasses.length) {
    const fallbackTitle = loadTimedOut
      ? t("loadTimeoutTitle", "Passes took too long to load")
      : loadError
        ? t("loadErrorTitle", "Unable to load your passes")
        : !dbUserId
          ? t("sessionPendingTitle", "Your pass session is still loading")
          : t("noPassFound", "No passes found");
    const fallbackMessage = loadTimedOut
      ? t("loadTimeoutMessage", "Check your connection and try again.")
      : loadError
        ? t(
            "loadErrorMessage",
            "We could not reach your pass information right now.",
          )
        : !dbUserId
          ? t(
              "sessionPendingMessage",
              "Your account is still being connected. Try again in a moment.",
            )
          : t("contactSupport", "Contact support to get your event passes");

    return (
      <View
        style={{
          backgroundColor: colors.background.paper,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: colors.divider,
          paddingVertical: layout === "compact" ? 16 : 34,
          paddingHorizontal: layout === "compact" ? 16 : 24,
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        <Image
          source={getSelectEventCardWatermark(isDark)}
          style={{
            position: "absolute",
            right: -30,
            bottom: -18,
            width: layout === "compact" ? 110 : 170,
            height: layout === "compact" ? 72 : 110,
            opacity: isDark ? 0.1 : 0.07,
          }}
          resizeMode="contain"
        />
        <NativeSafeIcon
          name="ticket"
          size={layout === "compact" ? 28 : 40}
          color={colors.text.disabled}
        />
        <Text
          style={{
            fontSize: 15,
            fontWeight: "700",
            color: colors.text.primary,
            marginTop: layout === "compact" ? 8 : 12,
          }}
        >
          {fallbackTitle}
        </Text>
        <Text
          style={{
            fontSize: 12,
            color: colors.text.secondary,
            marginTop: 6,
            textAlign: "center",
            lineHeight: 18,
          }}
        >
          {fallbackMessage}
        </Text>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 10,
            marginTop: 16,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("tryAgain", "Try again")}
            onPress={handleRetry}
            style={{
              paddingHorizontal: 18,
              paddingVertical: 10,
              borderRadius: 10,
              backgroundColor: colors.primary,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 13, fontWeight: "700" }}>
              {t("tryAgain", "Try again")}
            </Text>
          </Pressable>
          {canRestoreIncludedBslPasses && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Restore included BSL passes"
              disabled={restoringIncludedPasses}
              onPress={handleRestoreIncludedPasses}
              style={{
                paddingHorizontal: 18,
                paddingVertical: 10,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: colors.primary,
                opacity: restoringIncludedPasses ? 0.65 : 1,
              }}
            >
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 13,
                  fontWeight: "700",
                }}
              >
                {restoringIncludedPasses
                  ? "Restoring passes…"
                  : "Restore included passes"}
              </Text>
            </Pressable>
          )}
        </View>
        {canRestoreIncludedBslPasses && (
          <Text
            style={{
              color: colors.text.secondary,
              fontSize: 11,
              lineHeight: 16,
              marginTop: 10,
              textAlign: "center",
            }}
          >
            Restore your complimentary BSL General passes. Paid upgrades are
            never changed.
          </Text>
        )}
        {canClaimPass && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Have a pass? Claim it here"
            onPress={() => {
              setClaimError(
                dbUserId
                  ? null
                  : "Your account is still connecting. Please try again in a moment.",
              );
              setClaimModalVisible(true);
            }}
            style={{ marginTop: 12, paddingVertical: 4 }}
          >
            <Text
              style={{
                color: colors.primary,
                fontSize: 12,
                fontWeight: "700",
                textDecorationLine: "underline",
              }}
            >
              Have a pass? Claim it here
            </Text>
          </Pressable>
        )}
        <Modal
          transparent
          animationType="fade"
          visible={claimModalVisible}
          onRequestClose={() => setClaimModalVisible(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              padding: 24,
              backgroundColor: "rgba(0, 0, 0, 0.45)",
            }}
          >
            <View
              style={{
                backgroundColor: colors.background.paper,
                borderRadius: 18,
                padding: 20,
                gap: 12,
              }}
            >
              <Text
                style={{
                  color: colors.text.primary,
                  fontSize: 18,
                  fontWeight: "700",
                }}
              >
                Claim your pass
              </Text>
              <Text
                style={{
                  color: colors.text.secondary,
                  fontSize: 13,
                  lineHeight: 19,
                }}
              >
                Enter an invitation or courtesy code from the event team. Codes
                can be used only by the signed-in account.
              </Text>
              <TextInput
                accessibilityLabel="Pass or courtesy code"
                autoCapitalize="characters"
                autoCorrect={false}
                editable={!claimingPass}
                onChangeText={setClaimCode}
                placeholder="Enter code"
                placeholderTextColor={colors.text.disabled}
                value={claimCode}
                style={{
                  borderWidth: 1,
                  borderColor: colors.divider,
                  borderRadius: 10,
                  color: colors.text.primary,
                  fontSize: 15,
                  fontWeight: "600",
                  letterSpacing: 0.5,
                  paddingHorizontal: 12,
                  paddingVertical: 11,
                }}
              />
              {claimError && (
                <Text style={{ color: "#C81000", fontSize: 12 }}>
                  {claimError}
                </Text>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Redeem pass code"
                disabled={claimingPass || !dbUserId}
                onPress={handleClaimPassCode}
                style={{
                  alignItems: "center",
                  backgroundColor: colors.primary,
                  borderRadius: 10,
                  opacity: claimingPass || !dbUserId ? 0.65 : 1,
                  paddingVertical: 11,
                }}
              >
                <Text
                  style={{ color: "#fff", fontSize: 14, fontWeight: "700" }}
                >
                  {claimingPass ? "Redeeming…" : "Redeem code"}
                </Text>
              </Pressable>
              {canRestoreIncludedBslPasses && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Restore BSL complimentary passes"
                  disabled={restoringIncludedPasses}
                  onPress={async () => {
                    if (await handleRestoreIncludedPasses())
                      setClaimModalVisible(false);
                  }}
                  style={{ alignItems: "center", paddingVertical: 6 }}
                >
                  <Text
                    style={{
                      color: colors.primary,
                      fontSize: 13,
                      fontWeight: "700",
                    }}
                  >
                    Restore BSL complimentary passes
                  </Text>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close pass claim dialog"
                onPress={() => setClaimModalVisible(false)}
                style={{ alignItems: "center", paddingVertical: 4 }}
              >
                <Text style={{ color: colors.text.secondary, fontSize: 13 }}>
                  Cancel
                </Text>
              </Pressable>
            </View>
          </View>
        </Modal>
        {businessInviteRequestModal}
      </View>
    );
  }

  if (layout === "compact") {
    const pass = deck.find((candidate) => !candidate.isArchived) ?? deck[0];
    const activePass = !pass.isArchived;
    const backgroundColor = activePass
      ? uiTokens.colors.light.accentFill
      : colors.background.paper;
    const textColor = activePass
      ? uiTokens.colors.light.onAccent
      : colors.text.primary;
    const secondaryTextColor = activePass
      ? withAlpha(uiTokens.colors.light.onAccent, 204)
      : colors.text.secondary;

    return (
      <View>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={t(
            "wallet.showPassQr",
            `Show QR for ${pass.eventName} pass`,
          )}
          onPress={() =>
            router.push({
              pathname: "/(shared)/dashboard/pass-details",
              params: {
                passId: pass.pass_id,
                eventId: pass.eventId ?? pass.event_id,
              },
            } as any)
          }
        >
          <Surface
            mode={isDark ? "dark" : "light"}
            style={{
              position: "relative",
              backgroundColor,
              borderColor: activePass ? backgroundColor : colors.divider,
              borderRadius: uiTokens.radius.card,
              borderWidth: 1,
              gap: uiTokens.space.md,
              minHeight: 176,
              overflow: "hidden",
              padding: uiTokens.space.lg,
            }}
          >
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                width: 156,
                height: 156,
                top: -68,
                right: -22,
                borderRadius: uiTokens.radius.pill,
                borderWidth: uiTokens.control.borderWidth + 1,
                borderColor: withAlpha(uiTokens.colors.light.onAccent, 30),
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  width: 110,
                  height: 110,
                  borderRadius: uiTokens.radius.pill,
                  borderWidth: uiTokens.control.borderWidth + 1,
                  borderStyle: "dashed",
                  borderColor: withAlpha(uiTokens.colors.light.onAccent, 46),
                }}
              />
            </View>
            <View
              style={{
                alignItems: "center",
                flexDirection: "row",
                gap: uiTokens.space.sm,
                justifyContent: "space-between",
                zIndex: 1,
              }}
            >
              <Badge
                mode={isDark ? "dark" : "light"}
                tone={activePass ? "onMedia" : "neutral"}
                compact
              >
                {`${passSystemService.getPassTypeDisplayName(pass.pass_type).toUpperCase()} · ${t("wallet.entry", "Entry").toUpperCase()}`}
              </Badge>
            </View>

            <View style={{ gap: uiTokens.space.xs, zIndex: 1 }}>
              <Text
                numberOfLines={1}
                style={{
                  color: textColor,
                  fontSize: uiTokens.type.title,
                  fontWeight: "700",
                  letterSpacing: -0.5,
                }}
              >
                {pass.eventName}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  color: secondaryTextColor,
                  fontSize: uiTokens.type.caption,
                  marginTop: uiTokens.space.xs,
                }}
              >
                {[pass.eventDateLabel, pass.eventLocation]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            </View>

            <View
              style={{
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "space-between",
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: secondaryTextColor,
                paddingTop: uiTokens.space.sm,
                zIndex: 1,
              }}
            >
              <View style={{ gap: uiTokens.space.xs }}>
                <Text
                  style={{
                    color: secondaryTextColor,
                    fontSize: uiTokens.type.caption,
                    fontWeight: "700",
                    letterSpacing: 0.5,
                    textTransform: "uppercase",
                  }}
                >
                  {activePass
                    ? t("wallet.readyToScan", "Ready to scan")
                    : pass.status}
                </Text>
                <Text
                  style={{
                    color: textColor,
                    fontSize: uiTokens.type.caption,
                    fontWeight: "600",
                  }}
                >
                  {t("wallet.passNumber", `Pass #${pass.pass_number}`)}
                </Text>
              </View>
              <View
                style={{
                  alignItems: "center",
                  backgroundColor: uiTokens.colors.light.canvas,
                  borderRadius: uiTokens.radius.input,
                  flexDirection: "row",
                  gap: uiTokens.space.sm,
                  minHeight: uiTokens.control.compactHeight,
                  paddingHorizontal: uiTokens.space.md,
                }}
              >
                <NativeSafeIcon
                  name="qr-code"
                  size={16}
                  color={uiTokens.colors.light.accent}
                />
                <Text
                  style={{
                    color: uiTokens.colors.light.accent,
                    fontSize: uiTokens.type.caption,
                    fontWeight: "700",
                  }}
                >
                  {t("wallet.showQr", "Show QR")}
                </Text>
              </View>
            </View>
          </Surface>
        </Pressable>
        {businessInviteRequestModal}
      </View>
    );
  }

  // BSL intentionally keeps the legacy flat row: its tenant currently has
  // only two tour-stop passes, so a stack/search/filter surface adds motion
  // and controls without helping the attendee. The main hashpass.tech tenant
  // continues to use the stacked 3D wallet below.
  if (layout === "plain") {
    return (
      <View>
        {!hideWalletReload && (
          <View style={{ alignItems: "flex-end", marginBottom: 10 }}>
            <IconButton
              testID="passes-reload"
              label={t("wallet.reload", "Reload passes")}
              mode={isDark ? "dark" : "light"}
              accentColor={colors.primary}
              revealLabel
              disabled={isRefreshing}
              loading={isRefreshing}
              onPress={handleRetry}
            >
              <MaterialIcons name="refresh" size={18} color={colors.primary} />
            </IconButton>
          </View>
        )}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 20 }}
        >
          {isRefreshing ? (
            <PassCardsSkeleton
              colors={colors}
              layout="plain"
              label={t("wallet.refreshing", "Refreshing passes…")}
            />
          ) : (
            // Respect the Explorer's event scope here too: without this, a
            // single-tenant explorer (BSL, CBWeek, ...) rendered
            // every pass the signed-in user holds across every tenant --
            // including ones for events that tenant never mentions.
            (explorerFilters ? explorerFilteredPasses : walletPasses).map(
              (pass: WalletPass) => (
                <View
                  key={pass.id}
                  style={{ width: cardWidth, marginRight: 16 }}
                >
                  <PassWalletCard pass={pass} />
                </View>
              ),
            )
          )}
        </ScrollView>
        {businessInviteRequestModal}
      </View>
    );
  }

  return (
    <View>
      {!hideWalletControls && (
        <>
          {/* Summary strip */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 10,
              gap: 8,
            }}
          >
            <WalletStat
              colors={colors}
              value={counts.total}
              label={t("wallet.stat.total", "Passes")}
              isRefreshing={isRefreshing}
            />
            <WalletStat
              colors={colors}
              value={counts.live + counts.upcoming}
              label={t("wallet.stat.active", "Upcoming")}
              accent="#34A853"
              isRefreshing={isRefreshing}
            />
            <WalletStat
              colors={colors}
              value={counts.past}
              label={t("wallet.stat.past", "Past")}
              isRefreshing={isRefreshing}
            />
          </View>

          {/* Search + filters. Same bar the agenda, notifications and my-requests
              screens use, so filtering behaves identically everywhere. */}
          <View style={{ marginHorizontal: -20 }}>
            <UnifiedSearchAndFilter<WalletPass>
              data={walletPasses}
              onFilteredData={handleFilteredData}
              onSearchChange={handleSearchChange}
              searchPlaceholder={t(
                "wallet.searchPlaceholder",
                "Search your passes",
              )}
              filterGroups={filterGroups}
              customFilterLogic={customFilterLogic}
              showResultsCount={false}
            />
          </View>
        </>
      )}

      {!hideWalletReload && (
        <View style={{ alignItems: "flex-end", marginBottom: 10 }}>
          <IconButton
            testID="passes-reload"
            label={t("wallet.reload", "Reload passes")}
            mode={isDark ? "dark" : "light"}
            accentColor={colors.primary}
            revealLabel
            disabled={isRefreshing}
            loading={isRefreshing}
            onPress={handleRetry}
          >
            <MaterialIcons name="refresh" size={18} color={colors.primary} />
          </IconButton>
        </View>
      )}

      {isRefreshing ? (
        <PassCardsSkeleton
          colors={colors}
          layout="stacked"
          label={t("wallet.refreshing", "Refreshing passes…")}
        />
      ) : deck.length === 0 ? (
        <View style={{ paddingVertical: 34, alignItems: "center" }}>
          <MaterialIcons
            name="search-off"
            size={32}
            color={colors.text.disabled}
          />
          <Text
            style={{
              fontSize: 13,
              color: colors.text.secondary,
              marginTop: 10,
            }}
          >
            {t("wallet.noMatches", "No passes match your filters")}
          </Text>
        </View>
      ) : (
        <View style={{ marginTop: 10 }}>
          <View
            style={{
              height: PASS_CARD_HEIGHT,
              width: deckWidth,
              alignSelf: "center",
            }}
          >
            {/* Painted back-to-front so the front card is the last child:
                Android ignores zIndex in enough cases that document order is
                the only reliable stacking signal. */}
            {visibleDeck
              .map((pass, position) => ({ pass, position }))
              .reverse()
              .map(({ pass, position }) => (
                <StackedCard
                  key={pass.id}
                  pass={pass}
                  position={position}
                  width={cardWidth}
                  onBringToFront={() => setFrontId(pass.id)}
                />
              ))}
          </View>

          {deck.length > 1 && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                marginTop: 14,
              }}
            >
              <TouchableOpacity
                onPress={() => goToOffset(-1)}
                hitSlop={8}
                style={{ padding: 4 }}
              >
                <MaterialIcons
                  name="chevron-left"
                  size={22}
                  color={colors.text.secondary}
                />
              </TouchableOpacity>

              {stableOrder.map((pass, index) => (
                <Pressable
                  key={pass.id}
                  onPress={() => setFrontId(pass.id)}
                  hitSlop={6}
                  style={{
                    width: index === activeIndex ? 18 : 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor:
                      index === activeIndex ? pass.accentColor : colors.divider,
                  }}
                />
              ))}

              <TouchableOpacity
                onPress={() => goToOffset(1)}
                hitSlop={8}
                style={{ padding: 4 }}
              >
                <MaterialIcons
                  name="chevron-right"
                  size={22}
                  color={colors.text.secondary}
                />
              </TouchableOpacity>
            </View>
          )}

          <Text
            style={{
              fontSize: 11,
              color: colors.text.disabled,
              textAlign: "center",
              marginTop: 8,
            }}
          >
            {deck.length > 1
              ? t("wallet.stackHint", "Tap a card behind to bring it forward")
              : `${deck[0].eventName}`}
          </Text>
        </View>
      )}
      {businessInviteRequestModal}
    </View>
  );
};

/**
 * One card in the deck. Owns its own spring so a card promoted to the front
 * animates from wherever it was rather than snapping, which is what sells the
 * stack as physical rather than as a list that reordered.
 */
const StackedCard: React.FC<{
  pass: WalletPass;
  position: number;
  width: number;
  onBringToFront: () => void;
}> = ({ pass, position, width, onBringToFront }) => {
  const offset = useSharedValue(position);
  const isFront = position === 0;

  useEffect(() => {
    offset.value = withSpring(position, {
      damping: 18,
      stiffness: 160,
      mass: 0.7,
    });
  }, [offset, position]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: offset.value * STACK_OFFSET_X },
      { scale: 1 - offset.value * STACK_SCALE_STEP },
    ],
    opacity: 1 - offset.value * 0.12,
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          top: 0,
          left: 0,
          width,
          height: PASS_CARD_HEIGHT,
          zIndex: MAX_VISIBLE_STACK - position,
        },
        style,
      ]}
    >
      <PassWalletCard pass={pass} interactive={isFront} />

      {/* Cards behind are a single tap target: their own buttons must not fire
          from a tap whose only intent was "bring this one forward". */}
      {!isFront && (
        <Pressable
          onPress={onBringToFront}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: 16,
          }}
        />
      )}
    </Animated.View>
  );
};

const WalletStat: React.FC<{
  colors: any;
  value: number;
  label: string;
  accent?: string;
  isRefreshing?: boolean;
}> = ({ colors, value, label, accent, isRefreshing = false }) => (
  <View
    style={{
      flex: 1,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 14,
      backgroundColor: colors.background.paper,
      borderWidth: 1,
      borderColor: colors.divider,
    }}
  >
    {isRefreshing ? (
      <ActivityIndicator
        accessibilityLabel="Refreshing pass summary"
        color={accent || colors.primary}
        size="small"
        style={{ alignSelf: "flex-start", height: 22 }}
      />
    ) : (
      <Text
        style={{
          fontSize: 18,
          fontWeight: "800",
          color: accent || colors.text.primary,
        }}
      >
        {value}
      </Text>
    )}
    <Text
      style={{ fontSize: 10, color: colors.text.secondary, marginTop: 1 }}
      numberOfLines={1}
    >
      {label}
    </Text>
  </View>
);

// Mirrors the "no passes"/error fallback card below (same container, icon
// position, and title/subtitle typography) so loading, empty, and error are
// one consistent visual family instead of the loading state looking like a
// different, disconnected UI (a spinner+label row floating above a separate
// empty placeholder box).
const WalletSkeleton: React.FC<{
  colors: any;
  label: string;
  sublabel?: string;
  compact?: boolean;
}> = ({ colors, label, sublabel, compact = false }) => {
  const pulse = useSharedValue(0.5);

  useEffect(() => {
    pulse.value = withTiming(1, { duration: 900 });
  }, [pulse]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View
      style={{
        backgroundColor: colors.background.paper,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.divider,
        paddingVertical: compact ? uiTokens.space.lg : 34,
        paddingHorizontal: compact ? uiTokens.space.md : 24,
        alignItems: "center",
        minHeight: compact ? 144 : undefined,
        justifyContent: "center",
      }}
    >
      <Animated.View style={style}>
        <ActivityIndicator
          size={compact ? "small" : "large"}
          color={colors.primary}
        />
      </Animated.View>
      <Text
        style={{
          fontSize: 15,
          fontWeight: "700",
          color: colors.text.primary,
          marginTop: compact ? uiTokens.space.sm : 12,
        }}
      >
        {label}
      </Text>
      {sublabel ? (
        <Text
          style={{
            fontSize: 12,
            color: colors.text.secondary,
            marginTop: 6,
            textAlign: "center",
            lineHeight: 18,
          }}
        >
          {sublabel}
        </Text>
      ) : null}
    </View>
  );
};

export default PassesWallet;
