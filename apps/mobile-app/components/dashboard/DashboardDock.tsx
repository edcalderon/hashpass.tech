import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { IconButton, Surface } from "@hashpass/ui/primitives";
import { uiPalette, uiTokens } from "@hashpass/ui/tokens";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import { useTranslation } from "../../i18n/i18n";
import { NativeSafeIcon } from "../../lib/vector-icons";
import type { NativeSafeIconName } from "../../lib/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import QRScanner from "../QRScanner";
import { parseAuthQrScan } from "../../lib/auth-qr";
import { isMobileDashboardDockEnabled } from "../../lib/dashboard-navigation";

export default function DashboardDock() {
  const isMobile = useIsMobile();
  const { isLoggedIn } = useAuth();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const pathname = usePathname().replace(/\/$/, "");
  const router = useRouter();
  const [scannerVisible, setScannerVisible] = useState(false);
  const mode = isDark ? "dark" : "light";
  const palette = uiPalette(mode);

  if (!isMobile || !isLoggedIn || !isMobileDashboardDockEnabled()) return null;

  const walletActive =
    pathname.endsWith("/dashboard") ||
    pathname.endsWith("/dashboard/index") ||
    pathname.endsWith("/wallet");
  const exploreActive =
    pathname.endsWith("/events") || pathname.endsWith("/explore");
  const agentsActive = pathname.endsWith("/agents");
  const profileActive =
    pathname.endsWith("/profile") || pathname.endsWith("/profile-settings");

  const navItem = (
    label: string,
    icon: NativeSafeIconName,
    onPress: () => void,
    active: boolean,
  ) => (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
      <NativeSafeIcon
        name={icon}
        size={24}
        color={active ? palette.accent : palette.muted}
      />
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          { color: active ? palette.accent : palette.muted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  const onRawScan = async (data: string) => {
    const parsed = parseAuthQrScan(data);
    if (!parsed) return false;
    setScannerVisible(false);
    router.push({
      pathname: "/(shared)/dashboard/auth-qr-approve",
      params: { challengeId: parsed.challengeId },
    } as any);
    return true;
  };

  return (
    <>
      <Surface
        mode={mode}
        accessibilityRole="toolbar"
        accessibilityLabel={t(
          "dashboard.primaryNavigation",
          "Primary navigation",
        )}
        style={[
          styles.dock,
          {
            height: 84 + (insets.bottom || 0),
            paddingBottom: insets.bottom || 0,
            borderColor: palette.border,
          },
        ]}
      >
        {navItem(
          t("nav.explore", "Explore"),
          "event",
          () => router.navigate("/(shared)/dashboard/events" as any),
          exploreActive,
        )}
        {navItem(
          t("nav.wallet", "Wallet"),
          "wallet",
          () => router.navigate("/(shared)/dashboard" as any),
          walletActive,
        )}
        <View style={styles.scanSlot}>
          <IconButton
            mode={mode}
            label={t("dashboard.scanQr", "Scan QR")}
            size={56}
            onPress={() => setScannerVisible(true)}
            style={[
              styles.scanButton,
              { backgroundColor: palette.accent, borderColor: palette.canvas },
            ]}
          >
            <NativeSafeIcon name="qr-code" size={24} color={palette.onAccent} />
          </IconButton>
        </View>
        {navItem(
          t("nav.agents", "Agents"),
          "sparkles",
          () => router.navigate("/(shared)/dashboard/agents" as any),
          agentsActive,
        )}
        {navItem(
          t("nav.profile", "Profile"),
          "person",
          () => router.navigate("/(shared)/dashboard/profile" as any),
          profileActive,
        )}
      </Surface>

      {scannerVisible && (
        <QRScanner
          visible
          onClose={() => setScannerVisible(false)}
          onScanSuccess={() => setScannerVisible(false)}
          onScanError={() => undefined}
          onRawScan={onRawScan}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    elevation: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    paddingTop: uiTokens.space.sm,
    paddingHorizontal: uiTokens.space.xs,
    borderWidth: 0,
    borderTopWidth: uiTokens.control.borderWidth,
    borderRadius: 0,
    shadowColor: uiTokens.colors.light.text,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -4 },
  },
  item: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    gap: uiTokens.space.xs,
    paddingVertical: uiTokens.space.xs,
  },
  label: { fontSize: 11, fontWeight: "600" },
  scanSlot: { flex: 1, alignItems: "center" },
  scanButton: {
    width: 56,
    height: 56,
    marginTop: -20,
    borderWidth: 4,
    borderRadius: uiTokens.radius.circle,
  },
  pressed: { opacity: 0.72 },
});
