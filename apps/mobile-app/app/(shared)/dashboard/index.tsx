import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  ActivityIndicator,
  Easing,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import {
  ActionButton,
  Badge,
  IconButton,
  SegmentedTabs,
  Surface,
} from "@hashpass/ui/primitives";
import { uiPalette, uiTokens, withAlpha } from "@hashpass/ui/tokens";
import DashboardDock from "../../../components/dashboard/DashboardDock";
import PassesDisplay from "../../../components/PassesDisplay";
import { useEvent } from "../../../contexts/EventContext";
import { useIsMobile } from "../../../hooks/useIsMobile";
import { useTheme } from "../../../hooks/useTheme";
import { useDashboardPageLayout } from "../../../hooks/useDashboardPageLayout";
import { useMotionAllowed } from "../../../hooks/useMotionAllowed";
import { useTranslation } from "../../../i18n/i18n";
import { NativeSafeIcon } from "../../../lib/vector-icons";
import type { PassInfo } from "../../../lib/pass-system";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../contexts/ToastContext";
import { walletEnrollmentClient } from "../../../lib/wallet/enrollment-client";
import { fetchWalletBalanceSnapshot } from "../../../lib/wallet/balance-client";
import type { WalletBalanceSourceState } from "../../../lib/wallet/enrollment.types";
import type { BalanceState } from "../../../components/wallet/WalletEnrollmentView.types";
import DashboardWalletActionModal from "../../../components/dashboard/DashboardWalletActionModal";
import type { DashboardWalletAction } from "../../../components/dashboard/types/DashboardWalletActionModal.types";

const walletActionSkin = {
  fill: uiTokens.colors.light.accentFill,
  onFill: uiTokens.colors.light.onAccent,
  accent: uiTokens.colors.dark.text,
  soft: uiTokens.colors.dark.raised,
  border: uiTokens.colors.dark.border,
};

export default function DashboardHomeScreen() {
  const { event } = useEvent();
  const { dbUserId, isLoading: authLoading, user } = useAuth();
  const { showToast } = useToast();
  const isMobile = useIsMobile();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const { topInset, bottomInset, column } = useDashboardPageLayout();
  const { t } = useTranslation();
  const router = useRouter();
  const mode = isDark ? "dark" : "light";
  const palette = uiPalette(mode);
  const [passes, setPasses] = useState<PassInfo[]>([]);
  const [passesLoading, setPassesLoading] = useState(true);
  const [assetTabIndex, setAssetTabIndex] = useState(0);
  const [walletEnrollment, setWalletEnrollment] =
    useState<WalletBalanceSourceState>({
      status: "loading",
    });
  const [walletBalance, setWalletBalance] = useState<BalanceState>({
    status: "loading",
  });
  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [walletAction, setWalletAction] =
    useState<DashboardWalletAction | null>(null);
  const [balanceRefreshKey, setBalanceRefreshKey] = useState(0);
  const motionAllowed = useMotionAllowed();
  const orbitRotation = useRef(new Animated.Value(0)).current;
  const orbitPulse = useRef(new Animated.Value(0)).current;
  const isWide = width >= 760;
  const handlePassesLoaded = useCallback((loadedPasses: PassInfo[]) => {
    setPasses(loadedPasses);
  }, []);

  useEffect(() => {
    if (authLoading || (user && !dbUserId)) return;

    let isCurrent = true;
    if (!user) {
      setWalletEnrollment({ status: "error", reason: "unavailable" });
      setWalletBalance({ status: "unavailable" });
      return () => {
        isCurrent = false;
      };
    }

    setWalletEnrollment({ status: "loading" });
    setWalletBalance({ status: "loading" });
    const loadWalletBalance = async () => {
      try {
        const source = await walletEnrollmentClient.loadPublicBalanceSource();
        if (!isCurrent) return;
        setWalletEnrollment({ status: "ready", source });

        if (source.state !== "registered" || !source.wallet) {
          setWalletBalance({ status: "unavailable" });
          return;
        }

        const snapshot = await fetchWalletBalanceSnapshot(source.wallet);
        if (isCurrent) setWalletBalance({ status: "ready", snapshot });
      } catch (error) {
        if (!isCurrent) return;
        setWalletEnrollment({
          status: "error",
          reason:
            error instanceof Error && error.message === "wallet_not_enrolled"
              ? "not_enrolled"
              : "unavailable",
        });
        setWalletBalance({ status: "unavailable" });
      }
    };

    void loadWalletBalance();
    return () => {
      isCurrent = false;
    };
  }, [authLoading, balanceRefreshKey, dbUserId, user]);

  useEffect(() => {
    if (!motionAllowed) {
      orbitRotation.stopAnimation();
      orbitPulse.stopAnimation();
      orbitRotation.setValue(0);
      orbitPulse.setValue(0);
      return undefined;
    }

    const useNativeDriver = Platform.OS !== "web";
    const spin = Animated.loop(
      Animated.timing(orbitRotation, {
        toValue: 1,
        duration: 32000,
        easing: Easing.linear,
        useNativeDriver,
      }),
    );
    const breathe = Animated.loop(
      Animated.sequence([
        Animated.timing(orbitPulse, {
          toValue: 1,
          duration: 3600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
        Animated.timing(orbitPulse, {
          toValue: 0,
          duration: 3600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
      ]),
    );
    spin.start();
    breathe.start();
    return () => {
      spin.stop();
      breathe.stop();
    };
  }, [motionAllowed, orbitPulse, orbitRotation]);

  const orbitAngle = orbitRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const orbitScale = orbitPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.98, 1.025],
  });
  const orbitOpacity = orbitPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.58, 0.82],
  });

  const passCountLabel = passesLoading
    ? t("dashboard.summary.loadingPasses", "Loading passes…")
    : passes.length === 1
      ? t("dashboard.summary.onePass", "1 pass")
      : `${passes.length} ${t("dashboard.summary.passes", "passes")}`;
  const assetTabs = [
    { id: "tokens", label: t("dashboard.assets.tokens", "Tokens") },
    { id: "passes", label: t("dashboard.assets.passes", "Passes") },
    {
      id: "collectibles",
      label: t("dashboard.assets.collectibles", "Collectibles"),
    },
  ] as const;
  const activeAssetTab = assetTabs[assetTabIndex]?.id ?? assetTabs[0].id;
  const walletSource =
    walletEnrollment.status === "ready" ? walletEnrollment.source : null;
  const publicWallet =
    walletSource?.state === "registered" ? walletSource.wallet : null;
  const walletAddress = publicWallet?.ethereum.address ?? null;
  const actualBalance =
    walletBalance.status === "ready" ? walletBalance.snapshot.totals.USD : null;
  const balanceIsReady = actualBalance !== null;
  const balanceLabel = isBalanceHidden
    ? "••••••"
    : balanceIsReady
      ? `$${new Intl.NumberFormat(undefined, {
          maximumFractionDigits: 2,
          minimumFractionDigits: 2,
        }).format(actualBalance)}`
      : "—";
  const balanceDescription = isBalanceHidden
    ? t("dashboard.wallet.balanceHidden", "Balance hidden")
    : walletEnrollment.status === "loading" ||
        walletBalance.status === "loading"
      ? t("dashboard.wallet.balanceLoading", "Loading public chain balances…")
      : walletEnrollment.status === "error" &&
          walletEnrollment.reason === "not_enrolled"
        ? t(
            "dashboard.wallet.setupToView",
            "Set up your wallet to see balances",
          )
        : walletSource && walletSource.state !== "registered"
          ? t(
              "dashboard.wallet.completeSetupToView",
              "Complete wallet setup to see balances",
            )
          : balanceIsReady
            ? publicWallet?.network === "testnet"
              ? t(
                  "dashboard.wallet.testnetEstimate",
                  "Testnet balances · current market rates",
                )
              : t(
                  "dashboard.wallet.balanceNetworks",
                  "Ethereum · Bitcoin · Solana",
                )
            : t(
                "dashboard.wallet.balanceUnavailable",
                "Live balance is temporarily unavailable",
              );

  const openWallet = () => router.navigate("/(shared)/dashboard/wallet" as any);
  const openPasses = () =>
    router.navigate({
      pathname: "/(shared)/dashboard/wallet",
      params: { section: "passes" },
    } as any);
  const openEvents = () => router.navigate("/(shared)/dashboard/events" as any);
  const openAgents = () => router.navigate("/(shared)/dashboard/agents" as any);
  const copyWalletAddress = async () => {
    if (!walletAddress) return;
    try {
      await Clipboard.setStringAsync(walletAddress);
      showToast({
        type: "success",
        title: t("wallet.addressCopied", "Wallet address copied"),
        duration: 2200,
        inbox: false,
      });
    } catch {
      showToast({
        type: "error",
        title: t("wallet.copyFailed", "Could not copy wallet address"),
        duration: 2200,
        inbox: false,
      });
    }
  };

  const walletCard = (
    <Surface mode={mode} style={styles.walletHero}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.walletOrbitOuter,
          { opacity: orbitOpacity, transform: [{ scale: orbitScale }] },
        ]}
      >
        <Animated.View
          style={[
            styles.walletOrbitInner,
            { transform: [{ rotate: orbitAngle }] },
          ]}
        />
      </Animated.View>
      <View style={styles.walletHeader}>
        <View style={styles.walletMetaRow}>
          <Text style={styles.walletMuted}>
            {t("dashboard.wallet.totalBalance", "Total balance")}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isBalanceHidden
                ? t("dashboard.wallet.showBalance", "Show balance")
                : t("dashboard.wallet.hideBalance", "Hide balance")
            }
            onPress={() => setIsBalanceHidden((hidden) => !hidden)}
            hitSlop={8}
          >
            <NativeSafeIcon
              name={isBalanceHidden ? "eye-off" : "eye"}
              size={18}
              color={uiTokens.colors.dark.muted}
            />
          </Pressable>
          <Badge
            mode="dark"
            tone="neutral"
            compact
            markerColor={uiTokens.colors.light.success}
          >
            {publicWallet?.network === "testnet"
              ? t("dashboard.wallet.testnet", "Multi-chain · Testnet")
              : t("dashboard.wallet.multiChain", "Multi-chain")}
          </Badge>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(
            "dashboard.wallet.copyAddress",
            "Copy wallet address",
          )}
          disabled={!walletAddress}
          onPress={() => void copyWalletAddress()}
          style={styles.walletAddressPill}
        >
          <Text numberOfLines={1} style={styles.walletAddressText}>
            {walletAddress
              ? `${walletAddress.slice(0, 5)}…${walletAddress.slice(-4)}`
              : walletEnrollment.status === "loading"
                ? t("dashboard.wallet.addressLoading", "Loading wallet…")
                : walletSource?.state === "enrolled"
                  ? t("dashboard.wallet.addressSetup", "Wallet setup required")
                  : walletSource?.state === "provisioning"
                    ? t(
                        "dashboard.wallet.addressPending",
                        "Wallet setup in progress",
                      )
                    : walletEnrollment.status === "error" &&
                        walletEnrollment.reason === "not_enrolled"
                      ? t(
                          "dashboard.wallet.addressMissing",
                          "Wallet setup required",
                        )
                      : t(
                          "dashboard.wallet.addressUnavailable",
                          "Wallet status unavailable",
                        )}
          </Text>
          {walletAddress && (
            <NativeSafeIcon
              name="copy"
              size={15}
              color={uiTokens.colors.dark.text}
            />
          )}
        </Pressable>
      </View>
      <View style={styles.walletBalanceBlock}>
        <View style={styles.walletAmountRow}>
          <Text
            accessibilityRole="header"
            adjustsFontSizeToFit
            minimumFontScale={0.68}
            numberOfLines={1}
            style={styles.walletBalance}
          >
            {balanceLabel}
          </Text>
          {balanceIsReady && !isBalanceHidden && (
            <Text style={styles.walletCurrency}>USD</Text>
          )}
        </View>
        <View style={styles.walletBalanceCaption}>
          {walletBalance.status === "loading" && (
            <ActivityIndicator
              size="small"
              color={uiTokens.colors.light.success}
            />
          )}
          <Text style={[styles.walletMuted, styles.walletBalanceCaptionText]}>
            {balanceDescription}
          </Text>
          {!authLoading && user && (
            <IconButton
              mode="dark"
              size={36}
              label={t("dashboard.wallet.refreshBalance", "Refresh balance")}
              disabled={walletBalance.status === "loading"}
              onPress={() => setBalanceRefreshKey((key) => key + 1)}
            >
              <NativeSafeIcon
                name="refresh"
                size={17}
                color={uiTokens.colors.dark.muted}
              />
            </IconButton>
          )}
        </View>
      </View>
      <View style={styles.walletRule} />
      <View style={styles.walletActionRow}>
        <ActionButton
          mode="dark"
          skin={walletActionSkin}
          label={t("wallet.overview.send", "Send")}
          onPress={() => setWalletAction("send")}
          style={styles.walletActionButton}
          leadingIcon={
            <NativeSafeIcon
              name="arrow-up-right"
              size={17}
              color={uiTokens.colors.dark.text}
            />
          }
        />
        <ActionButton
          mode="dark"
          skin={walletActionSkin}
          variant="secondary"
          label={t("wallet.overview.receive", "Receive")}
          onPress={() => setWalletAction("receive")}
          style={styles.walletActionButton}
          leadingIcon={
            <NativeSafeIcon
              name="arrow-down-left"
              size={17}
              color={uiTokens.colors.dark.text}
            />
          }
        />
        <ActionButton
          mode="dark"
          skin={walletActionSkin}
          variant="secondary"
          label={t("wallet.overview.swap", "Swap")}
          onPress={() => setWalletAction("swap")}
          style={styles.walletActionButton}
          leadingIcon={
            <NativeSafeIcon
              name="swap"
              size={17}
              color={uiTokens.colors.dark.text}
            />
          }
        />
        <ActionButton
          mode="dark"
          skin={walletActionSkin}
          variant="secondary"
          label={t("wallet.overview.topUp", "Top up")}
          onPress={() => setWalletAction("top-up")}
          style={styles.walletActionButton}
          leadingIcon={
            <NativeSafeIcon
              name="plus"
              size={17}
              color={uiTokens.colors.dark.text}
            />
          }
        />
      </View>
    </Surface>
  );

  const passesSection = (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionTitle, { color: palette.text }]}
        >
          {t("dashboard.readyToScan", "Ready to scan")}
        </Text>
        <Pressable accessibilityRole="link" onPress={openPasses} hitSlop={8}>
          <Text style={[styles.link, { color: palette.accent }]}>
            {t("dashboard.allPasses", "All passes")}
          </Text>
        </Pressable>
      </View>
      <PassesDisplay
        mode="dashboard"
        showTitle={false}
        showPassComparison={false}
        walletLayout="compact"
        hideWalletControls
        hideWalletReload
        onPassesLoaded={handlePassesLoaded}
        onPassesLoadingChange={setPassesLoading}
      />
    </View>
  );

  const assetsSection = (
    <Surface mode={mode} style={styles.assetsCard}>
      <View style={styles.sectionHeading}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionTitle, { color: palette.text }]}
        >
          {t("dashboard.assets.title", "Assets")}
        </Text>
        {activeAssetTab === "passes" && (
          <Text style={[styles.assetCount, { color: palette.muted }]}>
            {passCountLabel}
          </Text>
        )}
      </View>
      <SegmentedTabs
        mode={mode}
        tabs={assetTabs}
        value={activeAssetTab}
        onChange={(nextTab) => {
          const nextIndex = assetTabs.findIndex((tab) => tab.id === nextTab);
          if (nextIndex >= 0) setAssetTabIndex(nextIndex);
        }}
        compact
        scrollable
        accessibilityLabel={t("dashboard.assets.title", "Assets")}
        accentColor={palette.accent}
      />

      {activeAssetTab === "tokens" && (
        <View style={styles.assetEmpty}>
          <View
            style={[styles.assetIcon, { backgroundColor: palette.accentSoft }]}
          >
            <NativeSafeIcon name="wallet" size={19} color={palette.accent} />
          </View>
          <View style={styles.assetCopy}>
            <Text style={[styles.assetTitle, { color: palette.text }]}>
              {t(
                "dashboard.assets.balanceSummary",
                "Your balance is shown above",
              )}
            </Text>
            <Text style={[styles.assetBody, { color: palette.muted }]}>
              {t(
                "dashboard.assets.balanceDetails",
                "Open Wallet & Contacts for asset details and wallet controls.",
              )}
            </Text>
          </View>
          <ActionButton
            mode={mode}
            variant="ghost"
            label={t("dashboard.summary.openWallet", "Open wallet")}
            onPress={openWallet}
          />
        </View>
      )}

      {activeAssetTab === "passes" && (
        <View style={styles.assetRows}>
          {passesLoading ? (
            <Text style={[styles.assetBody, { color: palette.muted }]}>
              {t("dashboard.summary.loadingPasses", "Loading passes…")}
            </Text>
          ) : passes.length === 0 ? (
            <View style={styles.assetEmpty}>
              <View
                style={[
                  styles.assetIcon,
                  { backgroundColor: palette.accentSoft },
                ]}
              >
                <NativeSafeIcon
                  name="ticket"
                  size={19}
                  color={palette.accent}
                />
              </View>
              <View style={styles.assetCopy}>
                <Text style={[styles.assetTitle, { color: palette.text }]}>
                  {t("dashboard.assets.noPasses", "No event passes yet")}
                </Text>
                <Text style={[styles.assetBody, { color: palette.muted }]}>
                  {t(
                    "dashboard.assets.browseEvents",
                    "Browse events to find your next pass.",
                  )}
                </Text>
              </View>
            </View>
          ) : (
            passes.slice(0, 3).map((pass) => (
              <Pressable
                key={pass.pass_id}
                accessibilityRole="link"
                onPress={openPasses}
                style={[styles.passRow, { borderBottomColor: palette.border }]}
              >
                <View
                  style={[
                    styles.passRowIcon,
                    { backgroundColor: palette.accentSoft },
                  ]}
                >
                  <NativeSafeIcon
                    name="ticket"
                    size={17}
                    color={palette.accent}
                  />
                </View>
                <View style={styles.passRowCopy}>
                  <Text
                    numberOfLines={1}
                    style={[styles.assetTitle, { color: palette.text }]}
                  >
                    {pass.event_name || pass.pass_type}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.assetBody, { color: palette.muted }]}
                  >
                    {pass.event_date_label || pass.status}
                  </Text>
                </View>
                <NativeSafeIcon
                  name="chevron-right"
                  size={17}
                  color={palette.muted}
                />
              </Pressable>
            ))
          )}
        </View>
      )}

      {activeAssetTab === "collectibles" && (
        <View style={styles.assetEmpty}>
          <View
            style={[styles.assetIcon, { backgroundColor: palette.accentSoft }]}
          >
            <NativeSafeIcon name="shapes" size={19} color={palette.accent} />
          </View>
          <View style={styles.assetCopy}>
            <Text style={[styles.assetTitle, { color: palette.text }]}>
              {t(
                "dashboard.assets.collectiblesTitle",
                "Collectible data unavailable",
              )}
            </Text>
            <Text style={[styles.assetBody, { color: palette.muted }]}>
              {t(
                "dashboard.assets.collectiblesBody",
                "Your available event passes are listed in the Passes tab.",
              )}
            </Text>
          </View>
        </View>
      )}
      <View style={[styles.assetFooter, { borderTopColor: palette.border }]}>
        <ActionButton
          mode={mode}
          variant="ghost"
          label={t("dashboard.assets.manageAssets", "Manage assets")}
          onPress={openWallet}
        />
      </View>
    </Surface>
  );

  const activitySection = (
    <Surface mode={mode} style={styles.activityCard}>
      <View style={styles.sectionHeading}>
        <Text
          accessibilityRole="header"
          style={[styles.sectionTitle, { color: palette.text }]}
        >
          {t("dashboard.activity.title", "Activity")}
        </Text>
        <Pressable accessibilityRole="link" onPress={openWallet} hitSlop={8}>
          <Text style={[styles.link, { color: palette.accent }]}>
            {t("dashboard.summary.openWallet", "Open wallet")}
          </Text>
        </Pressable>
      </View>
      <View style={styles.activityEmpty}>
        <View style={[styles.activityIcon, { borderColor: palette.border }]}>
          <NativeSafeIcon name="schedule" size={18} color={palette.muted} />
        </View>
        <View style={styles.assetCopy}>
          <Text style={[styles.assetTitle, { color: palette.text }]}>
            {t(
              "dashboard.activity.noneTitle",
              "Transaction history unavailable",
            )}
          </Text>
          <Text style={[styles.assetBody, { color: palette.muted }]}>
            {t(
              "dashboard.activity.noneBody",
              "Transaction history is not loaded in this dashboard yet.",
            )}
          </Text>
        </View>
      </View>
    </Surface>
  );

  const eventsSection = (
    <Pressable accessibilityRole="link" onPress={openEvents}>
      <Surface mode={mode} style={styles.linkCard}>
        <View
          style={[styles.linkIcon, { backgroundColor: palette.accentSoft }]}
        >
          <NativeSafeIcon name="event" size={19} color={palette.accent} />
        </View>
        <View style={styles.linkCardCopy}>
          <Text style={[styles.assetTitle, { color: palette.text }]}>
            {t("dashboard.events.explore", "Explore events")}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.assetBody, { color: palette.muted }]}
          >
            {event?.title ??
              t(
                "dashboard.events.subtitle",
                "Browse events and find your next pass",
              )}
          </Text>
        </View>
        <NativeSafeIcon name="chevron-right" size={18} color={palette.text} />
      </Surface>
    </Pressable>
  );

  const agentsSection = (
    <Pressable accessibilityRole="link" onPress={openAgents}>
      <Surface mode={mode} style={styles.agentShortcut}>
        <View
          style={[styles.agentIcon, { backgroundColor: palette.accentSoft }]}
        >
          <NativeSafeIcon name="sparkles" size={20} color={palette.accent} />
        </View>
        <View style={styles.linkCardCopy}>
          <Text style={[styles.assetTitle, { color: palette.text }]}>
            {t("dashboard.agents.ask", "Ask your agents")}
          </Text>
          <Text style={[styles.assetBody, { color: palette.muted }]}>
            {t("dashboard.summary.noAgents", "No agents to display")}
          </Text>
        </View>
        <NativeSafeIcon name="chevron-right" size={18} color={palette.text} />
      </Surface>
    </Pressable>
  );

  return (
    <View style={[styles.page, { backgroundColor: palette.surface }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          column,
          {
            paddingTop: topInset,
            paddingBottom: isMobile ? (insets.bottom || 0) + 112 : bottomInset,
          },
        ]}
      >
        {isWide ? (
          <View style={styles.columns}>
            <View style={styles.primaryColumn}>
              {walletCard}
              {assetsSection}
            </View>
            <View style={styles.secondaryColumn}>
              {passesSection}
              {activitySection}
              {eventsSection}
              {agentsSection}
            </View>
          </View>
        ) : (
          <View style={styles.mobileContent}>
            {walletCard}
            {passesSection}
            {assetsSection}
            {activitySection}
            {eventsSection}
            {agentsSection}
          </View>
        )}
      </ScrollView>
      <DashboardDock />
      {walletAction && (
        <DashboardWalletActionModal
          key={walletAction}
          action={walletAction}
          onClose={() => setWalletAction(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { width: "100%", paddingHorizontal: uiTokens.space.lg },
  columns: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: uiTokens.space.md,
    width: "100%",
  },
  primaryColumn: { flex: 1.5, minWidth: 0, gap: uiTokens.space.md },
  secondaryColumn: { flex: 1, minWidth: 0, gap: uiTokens.space.md },
  mobileContent: { gap: uiTokens.space.md },
  walletHero: {
    minHeight: 302,
    gap: uiTokens.space.lg,
    padding: uiTokens.space.xl,
    borderRadius: uiTokens.radius.card,
    backgroundColor: uiTokens.colors.dark.canvas,
    borderColor: uiTokens.colors.dark.border,
    overflow: "hidden",
  },
  walletOrbitOuter: {
    position: "absolute",
    width: 252,
    height: 252,
    top: -112,
    right: -46,
    borderRadius: uiTokens.radius.pill,
    borderWidth: 2,
    borderColor: withAlpha(uiTokens.colors.dark.text, 18),
    alignItems: "center",
    justifyContent: "center",
  },
  walletOrbitInner: {
    width: 164,
    height: 164,
    borderRadius: uiTokens.radius.pill,
    borderWidth: uiTokens.control.borderWidth + 2,
    borderStyle: "dashed",
    borderColor: withAlpha(uiTokens.colors.light.accent, 64),
  },
  walletHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: uiTokens.space.md,
    flexWrap: "wrap",
    zIndex: 1,
  },
  walletMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiTokens.space.sm,
    flexWrap: "wrap",
    flex: 1,
    minWidth: 0,
  },
  walletAddressPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: uiTokens.space.sm,
    maxWidth: "100%",
    minHeight: uiTokens.control.compactHeight,
    paddingHorizontal: uiTokens.space.md,
    borderRadius: uiTokens.radius.pill,
    backgroundColor: uiTokens.colors.dark.raised,
  },
  walletAddressText: {
    color: uiTokens.colors.dark.text,
    fontSize: uiTokens.type.caption,
    fontWeight: "600",
  },
  walletMuted: {
    color: uiTokens.colors.dark.muted,
    fontSize: uiTokens.type.caption,
  },
  walletBalanceBlock: {
    gap: uiTokens.space.xs,
    flex: 1,
    minHeight: 116,
    justifyContent: "center",
    zIndex: 1,
  },
  walletAmountRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: uiTokens.space.sm,
  },
  walletBalance: {
    color: uiTokens.colors.dark.text,
    fontSize: 52,
    fontWeight: "700",
    letterSpacing: -1.8,
  },
  walletCurrency: {
    color: uiTokens.colors.dark.muted,
    fontSize: uiTokens.type.body,
    fontWeight: "500",
  },
  walletBalanceCaption: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiTokens.space.sm,
  },
  walletBalanceCaptionText: { flexShrink: 1 },
  walletRule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: uiTokens.colors.dark.border,
  },
  walletActionRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: uiTokens.space.sm,
  },
  walletActionButton: {
    flex: 1,
    minWidth: 104,
    borderColor: uiTokens.colors.dark.border,
  },
  section: { gap: uiTokens.space.sm },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: uiTokens.space.sm,
  },
  sectionTitle: { fontSize: 17, fontWeight: "700" },
  link: {
    fontSize: uiTokens.type.caption,
    fontWeight: "700",
    paddingVertical: uiTokens.space.xs,
  },
  assetsCard: {
    padding: uiTokens.space.lg,
    gap: uiTokens.space.md,
    borderRadius: uiTokens.radius.card,
  },
  assetCount: { fontSize: uiTokens.type.caption },
  assetEmpty: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: uiTokens.space.md,
    paddingVertical: uiTokens.space.sm,
  },
  assetIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: uiTokens.radius.pill,
  },
  assetCopy: { flex: 1, minWidth: 150, gap: uiTokens.space.xs },
  assetTitle: { fontSize: uiTokens.type.label, fontWeight: "600" },
  assetBody: { fontSize: uiTokens.type.caption, lineHeight: 18 },
  assetRows: { minHeight: 100, justifyContent: "center" },
  passRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiTokens.space.sm,
    minHeight: 62,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  passRowIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: uiTokens.radius.input,
  },
  passRowCopy: { flex: 1, minWidth: 0, gap: uiTokens.space.xs },
  assetFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    paddingTop: uiTokens.space.xs,
  },
  activityCard: {
    padding: uiTokens.space.lg,
    gap: uiTokens.space.md,
    borderRadius: uiTokens.radius.card,
  },
  activityEmpty: {
    flexDirection: "row",
    alignItems: "center",
    gap: uiTokens.space.md,
    minHeight: 74,
  },
  activityIcon: {
    width: 38,
    height: 38,
    borderRadius: uiTokens.radius.pill,
    borderWidth: uiTokens.control.borderWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  linkCard: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: uiTokens.space.sm,
    padding: uiTokens.space.md,
    borderRadius: uiTokens.radius.media,
  },
  linkIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: uiTokens.radius.input,
  },
  linkCardCopy: { flex: 1, minWidth: 0, gap: uiTokens.space.xs },
  agentShortcut: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: uiTokens.space.sm,
    padding: uiTokens.space.sm,
    borderRadius: uiTokens.radius.pill,
  },
  agentIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: uiTokens.radius.pill,
  },
});
