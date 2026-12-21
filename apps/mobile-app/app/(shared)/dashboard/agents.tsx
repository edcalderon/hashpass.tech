import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Surface } from "@hashpass/ui/primitives";
import { uiPalette, uiTokens } from "@hashpass/ui/tokens";
import DashboardDock from "../../../components/dashboard/DashboardDock";
import { useIsMobile } from "../../../hooks/useIsMobile";
import { useTheme } from "../../../hooks/useTheme";
import { useDashboardPageLayout } from "../../../hooks/useDashboardPageLayout";
import { useTranslation } from "../../../i18n/i18n";
import { NativeSafeIcon } from "../../../lib/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AgentsScreen() {
  const isMobile = useIsMobile();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const { topInset, bottomInset, column } = useDashboardPageLayout();
  const { t } = useTranslation();
  const mode = isDark ? "dark" : "light";
  const palette = uiPalette(mode);

  return (
    <View style={[styles.page, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          column,
          {
            paddingTop: topInset,
            paddingBottom: isMobile ? (insets.bottom || 0) + 112 : bottomInset,
          },
        ]}
      >
        <View style={styles.heading}>
          <Text style={[styles.eyebrow, { color: palette.muted }]}>
            {t("dashboard.eyebrow", "YOUR HASHPASS")}
          </Text>
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: palette.text }]}
          >
            {t("nav.agents", "Agents")}
          </Text>
          <Text style={[styles.body, { color: palette.muted }]}>
            {t(
              "agents.description",
              "View the tools available in your HashPass workspace.",
            )}
          </Text>
        </View>

        <Surface mode={mode} style={styles.card}>
          <View
            style={[styles.iconTile, { backgroundColor: palette.accentSoft }]}
          >
            <NativeSafeIcon name="sparkles" size={22} color={palette.accent} />
          </View>
          <Text style={[styles.cardTitle, { color: palette.text }]}>
            {t("agents.emptyTitle", "No agents to display")}
          </Text>
          <Text style={[styles.body, { color: palette.muted }]}>
            {t(
              "agents.emptyBody",
              "Agents available to this workspace will appear here.",
            )}
          </Text>
        </Surface>

      </ScrollView>
      <DashboardDock />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: {
    width: "100%",
    paddingHorizontal: uiTokens.space.lg,
    gap: uiTokens.space.xl,
  },
  heading: { gap: uiTokens.space.sm },
  eyebrow: {
    fontSize: uiTokens.type.caption,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  title: {
    fontSize: uiTokens.type.heading,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  body: { fontSize: uiTokens.type.body, lineHeight: 23 },
  card: {
    alignItems: "flex-start",
    gap: uiTokens.space.sm,
    padding: uiTokens.space.lg,
    borderRadius: uiTokens.radius.card,
  },
  iconTile: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: uiTokens.radius.input,
  },
  cardTitle: { fontSize: 16, fontWeight: "700" },
});
