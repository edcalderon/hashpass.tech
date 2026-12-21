import React, { useEffect, useState } from "react";
import QRCode from "react-native-qrcode-svg";
import * as Clipboard from "expo-clipboard";
import {
  ActionButton,
  IconButton,
  ModalBackdrop,
  SegmentedTabs,
  Surface,
} from "@hashpass/ui/primitives";
import { uiPalette, uiTokens } from "@hashpass/ui/tokens";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../hooks/useAuth";
import { usePin } from "../../hooks/usePin";
import { useTheme } from "../../hooks/useTheme";
import { useTranslation } from "../../i18n/i18n";
import { useToast } from "../../contexts/ToastContext";
import { NativeSafeIcon } from "../../lib/vector-icons";
import { walletEnrollmentClient } from "../../lib/wallet/enrollment-client";
import type { WalletEnrollment } from "../../lib/wallet/enrollment.types";
import type {
  WalletChain,
  State as WalletEnrollmentState,
} from "../wallet/WalletEnrollmentView.types";
import PinFlow from "../security/PinFlow";
import type { DashboardWalletActionModalProps } from "./types/DashboardWalletActionModal.types";

const chains: { id: WalletChain; label: string }[] = [
  { id: "ethereum", label: "Ethereum" },
  { id: "bitcoin", label: "Bitcoin" },
  { id: "solana", label: "Solana" },
];

export default function DashboardWalletActionModal({
  action,
  onClose,
}: DashboardWalletActionModalProps) {
  const { dbUserId } = useAuth();
  const { isDark } = useTheme();
  const { t } = useTranslation("wallet");
  const { showToast } = useToast();
  const mode = isDark ? "dark" : "light";
  const palette = uiPalette(mode);
  const pin = usePin(dbUserId);
  const { lock } = pin;
  const { height, width } = useWindowDimensions();
  const compact = width < 480 || height < 700;
  const insets = useSafeAreaInsets();
  const [authorized, setAuthorized] = useState(false);
  const [enrollment, setEnrollment] = useState<WalletEnrollmentState>({
    status: "loading",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [chain, setChain] = useState<WalletChain>("ethereum");
  const proofScope = action === "receive" ? "wallet:unlock" : "wallet:sign";

  useEffect(() => () => lock(), [lock]);

  useEffect(() => {
    if (!authorized || !dbUserId || action !== "receive") return undefined;
    let current = true;
    setEnrollment({ status: "loading" });
    void walletEnrollmentClient
      .load()
      .then((row: WalletEnrollment) => {
        if (current) setEnrollment({ status: "ready", row });
      })
      .catch((error: unknown) => {
        if (!current) return;
        setEnrollment({
          status: "error",
          reason:
            error instanceof Error && error.message === "wallet_not_enrolled"
              ? "not_enrolled"
              : "unavailable",
        });
      });
    return () => {
      current = false;
    };
  }, [action, authorized, dbUserId, loadAttempt]);

  const title =
    action === "top-up"
      ? t("overview.topUp", "Top up")
      : t(
          `overview.${action}`,
          action === "send"
            ? "Send"
            : action === "receive"
              ? "Receive"
              : "Swap",
        );
  const wallet =
    enrollment.status === "ready" && enrollment.row.state === "registered"
      ? enrollment.row.wallet
      : null;
  const currentChain = chains.find((item) => item.id === chain) ?? chains[0];
  const address = wallet?.[chain].address;

  const copyAddress = async () => {
    if (!address) return;
    try {
      await Clipboard.setStringAsync(address);
      showToast({
        type: "success",
        title: t("overview.addressCopied", "Address copied"),
        duration: 2200,
        inbox: false,
      });
    } catch {
      showToast({
        type: "error",
        title: t("overview.copyFailed", "Could not copy address"),
        duration: 2200,
        inbox: false,
      });
    }
  };

  const body =
    enrollment.status === "error"
      ? enrollment.reason === "not_enrolled"
        ? t(
            "overview.receivePending",
            "Your wallet is not set up yet. Set it up before using wallet actions.",
          )
        : t(
            "overview.unavailable",
            "Wallet status unavailable. Please try again.",
          )
      : enrollment.status === "ready" && enrollment.row.state !== "registered"
        ? enrollment.row.state === "provisioning"
          ? t(
              "overview.interrupted",
              "Wallet setup is incomplete. Keep the original device and its stored wallet. Do not create a replacement wallet.",
            )
          : t(
              "overview.noKeys",
              "Your account is enrolled. No keys have been created yet.",
            )
        : action === "send"
          ? t(
              "overview.sendNote",
              "Sending arrives with signed transactions after the security rollout.",
            )
          : action === "swap"
            ? t(
                "overview.swapUnavailable",
                "Swapping is not available yet. No transaction has been submitted.",
              )
            : t(
                "overview.topUpUnavailable",
                "Top ups are not available yet. You can receive funds using a supported wallet address.",
              );

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <ModalBackdrop
        mode={mode}
        style={[
          styles.backdrop,
          {
            paddingTop: insets.top + uiTokens.space.md,
            paddingBottom: insets.bottom + uiTokens.space.md,
          },
        ]}
      >
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <Surface
          mode={mode}
          accessibilityViewIsModal
          style={[
            styles.dialog,
            {
              maxHeight:
                height - insets.top - insets.bottom - uiTokens.space.xl,
            },
          ]}
        >
          <ScrollView
            contentContainerStyle={[styles.content, compact && styles.contentCompact]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <View
                style={[
                  styles.headingIcon,
                  { backgroundColor: palette.accentSoft },
                ]}
              >
                <NativeSafeIcon
                  name={
                    action === "send"
                      ? "arrow-up-right"
                      : action === "receive"
                        ? "arrow-down-left"
                        : action === "swap"
                          ? "swap"
                          : "plus"
                  }
                  size={22}
                  color={palette.accent}
                />
              </View>
              <View style={styles.headingCopy}>
                <Text
                  accessibilityRole="header"
                  style={[styles.title, { color: palette.text }]}
                >
                  {title}
                </Text>
                <Text style={[styles.subtitle, { color: palette.muted }]}>
                  {authorized
                    ? t("overview.actionAuthorized", "Wallet action")
                    : t(
                        "overview.actionSecurity",
                        "Confirm with your PIN to continue",
                      )}
                </Text>
              </View>
              <IconButton
                mode={mode}
                label={t("menu.close", "Close")}
                onPress={onClose}
              >
                <NativeSafeIcon name="close" size={18} color={palette.muted} />
              </IconButton>
            </View>

            {!dbUserId ? (
              <Text style={[styles.body, { color: palette.text }]}>
                {t("overview.signIn", "Sign in to use your wallet.")}
              </Text>
            ) : !authorized ? (
              <View style={[styles.pinSection, compact && styles.pinSectionCompact]}>
                <Text
                  style={[
                    styles.body,
                    compact && styles.compactBody,
                    { color: palette.muted },
                  ]}
                >
                  {t(
                    "overview.pinModalHint",
                    "Your wallet stays protected while this dashboard remains open.",
                  )}
                </Text>
                <PinFlow
                  mode={mode}
                  pin={pin}
                  scope={proofScope}
                  intent="unlock"
                  onDone={() => setAuthorized(true)}
                  onCancel={onClose}
                />
              </View>
            ) : action !== "receive" ? (
              <View style={styles.statusBlock}>
                <Text style={[styles.comingSoon, { color: palette.text }]}>
                  {t("overview.actionUnavailableTitle", "Not available yet")}
                </Text>
                <Text style={[styles.body, { color: palette.muted }]}>
                  {body}
                </Text>
              </View>
            ) : enrollment.status === "loading" ? (
              <View style={styles.statusBlock}>
                <ActivityIndicator color={palette.accent} />
                <Text style={[styles.body, { color: palette.muted }]}>
                  {t("overview.loading", "Checking wallet status…")}
                </Text>
              </View>
            ) : enrollment.status === "error" ? (
              <View style={styles.statusBlock}>
                <Text style={[styles.body, { color: palette.text }]}>
                  {body}
                </Text>
                {enrollment.reason === "unavailable" && (
                  <ActionButton
                    mode={mode}
                    variant="secondary"
                    label={t("enrollment.tryAgain", "Try again")}
                    onPress={() => setLoadAttempt((attempt) => attempt + 1)}
                  />
                )}
              </View>
            ) : !wallet ? (
              <Text style={[styles.body, { color: palette.text }]}>{body}</Text>
            ) : action === "receive" ? (
              <View style={styles.receiveSection}>
                <Text style={[styles.body, { color: palette.muted }]}>
                  {t(
                    "overview.receiveQrHint",
                    "Scan this code to send funds to this public address.",
                    { chain: currentChain.label },
                  )}
                </Text>
                <SegmentedTabs
                  mode={mode}
                  tabs={chains}
                  value={chain}
                  onChange={setChain}
                  fullWidth
                  accessibilityLabel={t(
                    "overview.receiveNetworks",
                    "Receiving network",
                  )}
                  accentColor={palette.accent}
                />
                <View
                  style={[
                    styles.qrFrame,
                    {
                      backgroundColor: palette.raised,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <QRCode
                    value={address ?? ""}
                    size={uiTokens.space.section * 4}
                    color={palette.text}
                    backgroundColor={palette.raised}
                    quietZone={uiTokens.space.sm}
                    ecl="H"
                  />
                </View>
                <View style={styles.addressBlock}>
                  <Text style={[styles.networkLabel, { color: palette.muted }]}>
                    {currentChain.label} ·{" "}
                    {wallet.network === "testnet"
                      ? t("overview.testnet", "Testnet")
                      : t("overview.mainnet", "Mainnet")}
                  </Text>
                  <Text
                    selectable
                    style={[styles.address, { color: palette.text }]}
                  >
                    {address}
                  </Text>
                  <ActionButton
                    mode={mode}
                    variant="secondary"
                    label={t("overview.copyAddress", "Copy address")}
                    leadingIcon={
                      <NativeSafeIcon
                        name="copy"
                        size={17}
                        color={palette.accent}
                      />
                    }
                    onPress={() => {
                      void copyAddress();
                    }}
                  />
                </View>
                <Text style={[styles.disclaimer, { color: palette.muted }]}>
                  {t(
                    "overview.receiveDisclaimer",
                    "Check the network before sending. HASHPASS cannot recover funds sent to a wrong network.",
                  )}
                </Text>
              </View>
            ) : (
              <View style={styles.statusBlock}>
                <Text style={[styles.comingSoon, { color: palette.text }]}>
                  {t("overview.actionUnavailableTitle", "Not available yet")}
                </Text>
                <Text style={[styles.body, { color: palette.muted }]}>
                  {body}
                </Text>
              </View>
            )}
          </ScrollView>
        </Surface>
      </ModalBackdrop>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: uiTokens.space.md,
  },
  dialog: { maxWidth: 560, width: "100%" },
  content: { gap: uiTokens.space.xl, padding: uiTokens.space.xl },
  contentCompact: { gap: uiTokens.space.md, padding: uiTokens.space.md },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: uiTokens.space.md,
  },
  headingIcon: {
    alignItems: "center",
    borderRadius: uiTokens.radius.circle,
    height: uiTokens.space.section,
    justifyContent: "center",
    width: uiTokens.space.section,
  },
  headingCopy: { flex: 1, gap: uiTokens.space.xs },
  title: { fontSize: uiTokens.type.title, fontWeight: "700" },
  subtitle: {
    fontSize: uiTokens.type.label,
    lineHeight: uiTokens.type.label + uiTokens.space.sm,
  },
  pinSection: { gap: uiTokens.space.lg },
  pinSectionCompact: { gap: uiTokens.space.md },
  statusBlock: { alignItems: "center", gap: uiTokens.space.lg },
  receiveSection: { alignItems: "stretch", gap: uiTokens.space.lg },
  body: {
    fontSize: uiTokens.type.body,
    lineHeight: uiTokens.type.body + uiTokens.space.md,
    textAlign: "center",
  },
  compactBody: {
    fontSize: uiTokens.type.label,
    lineHeight: uiTokens.type.label + uiTokens.space.sm,
  },
  comingSoon: {
    fontSize: uiTokens.type.heading,
    fontWeight: "700",
    textAlign: "center",
  },
  qrFrame: {
    alignSelf: "center",
    borderRadius: uiTokens.radius.media,
    borderWidth: uiTokens.control.borderWidth,
    padding: uiTokens.space.lg,
  },
  addressBlock: { alignItems: "center", gap: uiTokens.space.sm },
  networkLabel: { fontSize: uiTokens.type.label, fontWeight: "600" },
  address: {
    fontSize: uiTokens.type.body,
    lineHeight: uiTokens.type.body + uiTokens.space.md,
    textAlign: "center",
  },
  disclaimer: {
    fontSize: uiTokens.type.caption,
    lineHeight: uiTokens.type.caption + uiTokens.space.sm,
    textAlign: "center",
  },
});
