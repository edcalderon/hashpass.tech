import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ActionButton, Surface } from "@hashpass/ui/primitives";
import { uiPalette, uiTokens } from "@hashpass/ui/tokens";
import DashboardDock from "../../../components/dashboard/DashboardDock";
import { useEvent } from "../../../contexts/EventContext";
import { useIsMobile } from "../../../hooks/useIsMobile";
import { useTheme } from "../../../hooks/useTheme";
import { useDashboardPageLayout } from "../../../hooks/useDashboardPageLayout";
import { useTranslation } from "../../../i18n/i18n";
import { NativeSafeIcon } from "../../../lib/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AgentsScreen() {
  const { event } = useEvent();
  const isMobile = useIsMobile();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const { topInset, bottomInset, column } = useDashboardPageLayout();
  const { t } = useTranslation();
  const router = useRouter();
  const mode = isDark ? "dark" : "light";
  const palette = uiPalette(mode);

  const openEventRoom = () => {
    if (!event) {
      router.navigate("/(shared)/dashboard/events" as any);
      return;
    }
    router.push({
      pathname: "/(shared)/dashboard/event-chat",
      params: { eventId: event.id },
    } as any);
  };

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

        <View style={styles.section}>
          <Text
            accessibilityRole="header"
            style={[styles.sectionTitle, { color: palette.text }]}
          >
            {t("agents.eventTools", "Event tools")}
          </Text>
          <Surface mode={mode} style={styles.eventCard}>
            <View
              style={[styles.iconTile, { backgroundColor: palette.accentSoft }]}
            >
              <NativeSafeIcon name="chat" size={22} color={palette.accent} />
            </View>
            <View style={styles.eventCopy}>
              <Text style={[styles.cardTitle, { color: palette.text }]}>
                {t("agents.eventRoom", "Event room")}
              </Text>
              <Text style={[styles.body, { color: palette.muted }]}>
                {event
                  ? t(
                      "agents.eventRoomDescription",
                      "Open the room chat for your current event.",
                    )
                  : t(
                      "agents.chooseEventDescription",
                      "Choose an event to open its room chat.",
                    )}
              </Text>
            </View>
            <ActionButton
              mode={mode}
              variant="secondary"
              label={
                event
                  ? t("agents.openEventRoom", "Open event room")
                  : t("agents.exploreEvents", "Browse events")
              }
              leadingIcon={
                <NativeSafeIcon
                  name={event ? "chat" : "event"}
                  size={18}
                  color={palette.accent}
                />
              }
              onPress={openEventRoom}
            />
          </Surface>
        </View>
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
  section: { gap: uiTokens.space.md },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: uiTokens.space.md,
    padding: uiTokens.space.lg,
    borderRadius: uiTokens.radius.card,
  },
  eventCopy: { flex: 1, minWidth: 180, gap: uiTokens.space.xs },
});
