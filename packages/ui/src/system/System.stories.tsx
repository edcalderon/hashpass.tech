import React from "react";
import { View, Text } from "react-native";
import type { Meta, StoryObj } from "@storybook/react";
import {
  ActionButton,
  IconButton,
  ModalBackdrop,
  Badge,
  FilterChip,
  SegmentedTabs,
  FormField,
  SearchField,
  HoverText,
  Surface,
  type ControlSkin,
} from "./primitives";
import { SettingsToggle } from "../settings/SettingsMenu";
import { contrastRatio, onFillPairs, uiPalette, uiTokens, type ColorMode } from "./tokens";
function Catalog({ mode = "light" }: { mode?: ColorMode }) {
  const palette = uiPalette(mode);
  const [removeBackground, setRemoveBackground] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");
  return (
    <View
      style={{
        backgroundColor: palette.canvas,
        padding: uiTokens.space.xl,
        gap: uiTokens.space.xl,
        width: "100%",
        maxWidth: 900,
      }}
    >
      <Text
        style={{
          color: palette.text,
          fontSize: uiTokens.type.heading,
          fontWeight: "700",
        }}
      >
        HASHPASS interface system
      </Text>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: uiTokens.space.sm,
        }}
      >
        <Badge mode={mode}>Featured</Badge>
        <Badge mode={mode} tone="neutral">
          Upcoming
        </Badge>
        <Badge mode={mode} tone="neutral" markerColor={uiTokens.feature.green} compact>
          Panel
        </Badge>
        <Badge
          mode={mode}
          tone="neutral"
          compact
          markerColor={uiTokens.feature.cyan}
          leadingIcon={<Text style={{ color: palette.accent }}>◎</Text>}
        >
          Networking
        </Badge>
        <Badge mode={mode} tone="onMedia">
          Organizer media
        </Badge>
        <Badge
          mode={mode}
          tone="onMedia"
          compact
          onPress={() => undefined}
          accessibilityLabel="Interactive badge"
        >
          Interactive
        </Badge>
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: uiTokens.space.sm,
          alignItems: "center",
        }}
      >
        <Badge
          mode={mode}
          tone="neutral"
          tint={uiPalette(mode).success}
          trailingIcon={<Text style={{ color: uiPalette(mode).success }}>✓</Text>}
          onPress={() => undefined}
          accessibilityLabel="Tinted status badge"
        >
          Active
        </Badge>
        <Badge mode={mode} tone="neutral" tint={uiTokens.feature.cyan}>
          Workshop with a long translated label that must truncate
        </Badge>
        <Badge
          revealLabel
          mode={mode}
          tone="neutral"
          tint={uiTokens.feature.green}
          surfaceColor={palette.surface}
          leadingIcon={<Text style={{ color: palette.accent }}>◎</Text>}
          badgeTestID="story-reveal-badge"
        >
          Keynote
        </Badge>
        <Badge
          revealLabel
          mode="dark"
          tone="onMedia"
          tint={uiTokens.feature.cyan}
          leadingIcon={<Text style={{ color: uiTokens.feature.cyan }}>◎</Text>}
        >
          Over media
        </Badge>
      </View>
      <Surface mode={mode}>
        <Text
          style={{
            color: palette.text,
            fontSize: uiTokens.type.title,
            fontWeight: "700",
          }}
        >
          One surface, across platforms
        </Text>
        <Text
          style={{
            color: palette.muted,
            fontSize: uiTokens.type.body,
            lineHeight: 26,
            marginTop: uiTokens.space.md,
          }}
        >
          Cards use a quiet border and 24px corners. Media uses 16px. Inputs use
          12px. Pills are reserved for labels and actions.
        </Text>
      </Surface>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: uiTokens.space.md,
        }}
      >
        <ActionButton mode={mode} label="Explore events" />
        <ActionButton
          mode={mode}
          label="Next"
          trailingIcon={<Text style={{ color: palette.onAccent }}>→</Text>}
        />
        <ActionButton mode={mode} label="Learn more" variant="secondary" />
        <ActionButton
          mode={mode}
          label="A longer translated action label"
          labelNumberOfLines={1}
          tooltipText="A longer translated action label"
          variant="secondary"
          style={{ maxWidth: 180 }}
        />
        <ActionButton mode={mode} label="Cancel" variant="ghost" />
        <ActionButton mode={mode} label="Saving" loading />
        <ActionButton mode={mode} label="Unavailable" disabled />
      </View>
      <View style={{ width: 320, maxWidth: "100%", gap: uiTokens.space.sm }}>
        <Text style={{ color: palette.muted, fontSize: uiTokens.type.label, fontWeight: "700" }}>
          Numeric keypad keys
        </Text>
        {[["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["", "0", "⌫"]].map((row, rowIndex) => (
          <View key={rowIndex} style={{ flexDirection: "row", justifyContent: "space-between", width: "100%" }}>
            {row.map((label, columnIndex) => label ? (
              <ActionButton
                key={label}
                mode={mode}
                variant="secondary"
                label={label}
                accessibilityLabel={label === "⌫" ? "Delete last digit" : label}
                labelStyle={{ fontSize: uiTokens.type.title, lineHeight: 30, fontWeight: "700" }}
                style={{ width: "30%", minHeight: 60, paddingHorizontal: 0, paddingVertical: uiTokens.space.sm }}
              />
            ) : <View key={`${rowIndex}-${columnIndex}`} style={{ width: "30%", minHeight: 60 }} />)}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: uiTokens.space.sm }}>
        {onFillPairs.map(([fill, on]) => (
          <View
            key={fill}
            style={{
              backgroundColor: palette[fill],
              borderRadius: uiTokens.radius.input,
              paddingHorizontal: uiTokens.space.lg,
              paddingVertical: uiTokens.space.md,
            }}
          >
            <Text style={{ color: palette[on], fontWeight: "800" }}>
              {fill} / {on}: {contrastRatio(palette[on], palette[fill]).toFixed(1)}:1
            </Text>
          </View>
        ))}
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: uiTokens.space.sm,
        }}
      >
        <FilterChip mode={mode} label="All events" />
        <FilterChip mode={mode} label="Upcoming" selected />
        <FilterChip mode={mode} skin={productSkin(mode)} label="Product skin" selected />
        <ActionButton mode={mode} skin={productSkin(mode)} label="Product skin" />
        <FilterChip
          mode={mode}
          label="A longer translated filter that wraps without clipping"
        />
      </View>
      <SegmentedTabs
        mode={mode}
        value="messages"
        onChange={() => undefined}
        tabs={[
          { id: "all", label: "All" },
          { id: "messages", label: "Messages", count: 3 },
          { id: "updates", label: "Updates" },
          { id: "archive", label: "Archive" },
        ]}
      />
      <View style={{ width: 320, maxWidth: "100%" }}>
        <SegmentedTabs
          mode={mode}
          scrollable
          compact
          accessibilityLabel="Scrollable notification categories"
          value="updates"
          onChange={() => undefined}
          tabs={[
            { id: "all", label: "All" },
            { id: "messages", label: "Messages", count: 3 },
            { id: "updates", label: "Updates", count: 1 },
            { id: "archive", label: "Archive" },
            { id: "events", label: "Events" },
            { id: "passes", label: "Passes" },
            { id: "settings", label: "Settings" },
            { id: "speakers", label: "Long translated speaker settings" },
          ]}
        />
      </View>
      <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption }}>
        Compact tabs retain label size and 44px touch targets. Swipe on mobile or scroll horizontally on web to reveal the remaining sections.
      </Text>
      <View style={{ gap: uiTokens.space.sm }}>
        <Text style={{ color: palette.text, fontSize: uiTokens.type.label, fontWeight: "700" }}>
          Standalone settings switch
        </Text>
        <SettingsToggle
          mode={mode}
          label="Remove photo background"
          description="Keep the person and turn the rest of the photo transparent, with a longer description that wraps cleanly."
          note="Processed on this device."
          checked={removeBackground}
          onChange={setRemoveBackground}
        />
        <SettingsToggle
          mode={mode}
          label="Removing background…"
          description="Your photo is being processed."
          checked
          disabled
          onChange={() => undefined}
        />
      </View>
      <SegmentedTabs
        mode={mode}
        fullWidth
        value="events"
        onChange={() => undefined}
        tabs={[
          { id: "events", label: "Events" },
          { id: "passes", label: "Passes" },
        ]}
      />
      <View style={{ flexDirection: "row", gap: uiTokens.space.sm }}>
        <IconButton mode={mode} label="Reload events">
          <Text style={{ color: palette.accent }}>↻</Text>
        </IconButton>
        <IconButton mode={mode} label="Reload events" revealLabel>
          <Text style={{ color: palette.accent }}>↻</Text>
        </IconButton>
        <IconButton mode={mode} label="Reload" revealLabel size={30}>
          <Text style={{ color: palette.accent }}>↻</Text>
        </IconButton>
        <IconButton
          mode={mode}
          label="Bookmark"
          revealLabel
          preserveBaseStyleOnReveal
          size={30}
        >
          <Text style={{ color: palette.accent }}>☆</Text>
        </IconButton>
      </View>
      <View style={{ gap: uiTokens.space.md }}>
        <Text
          style={{
            color: palette.muted,
            fontSize: uiTokens.type.label,
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: 1,
          }}
        >
          IconButton interactions
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: uiTokens.space.sm }}>
          <IconButton mode={mode} label="Refresh agenda" revealLabel>
            <Text style={{ color: palette.accent }}>↻</Text>
          </IconButton>
          <IconButton
            mode={mode}
            label="A longer translated label that still fits the expanded pill"
            revealLabel
          >
            <Text style={{ color: palette.accent }}>↻</Text>
          </IconButton>
          <IconButton
            mode={mode}
            label="Refresh agenda"
            revealLabel
            loading
            loadingLabel="Refreshing"
          >
            <Text style={{ color: palette.accent }}>↻</Text>
          </IconButton>
          <View
            style={{
              backgroundColor: palette.overlay,
              borderRadius: uiTokens.radius.media,
              flexDirection: "row",
              gap: uiTokens.space.sm,
              justifyContent: "space-between",
              minWidth: 260,
              padding: uiTokens.space.sm,
            }}
          >
            <IconButton
              mode="dark"
              label="On agenda"
              accentColor="#FFFFFF"
              revealLabel
              preserveBaseStyleOnReveal
              size={30}
              surfaceStyle={{ backgroundColor: uiTokens.effects.mediaOverlayStrong, borderColor: uiTokens.effects.mediaBorder }}
            >
              <Text style={{ color: palette.success }}>✓</Text>
            </IconButton>
            <IconButton
              mode="dark"
              label="Bookmark session"
              revealText="Bookmark"
              accentColor="#FFFFFF"
              revealLabel
              pinnedOpen
              preserveBaseStyleOnReveal
              size={30}
              surfaceStyle={{ backgroundColor: uiTokens.effects.mediaOverlayStrong, borderColor: uiTokens.effects.mediaBorder }}
            >
              <Text style={{ color: "#FFFFFF" }}>☆</Text>
            </IconButton>
          </View>
          <IconButton mode={mode} label="Disabled action" revealLabel disabled>
            <Text style={{ color: palette.accent }}>↻</Text>
          </IconButton>
          <IconButton
            mode={mode}
            label="Accent override"
            revealLabel
            accentColor={uiTokens.feature.cyan}
          >
            <Text style={{ color: uiTokens.feature.cyan }}>◎</Text>
          </IconButton>
        </View>
        <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, lineHeight: 18 }}>
          Hover or focus a reveal button to expand its label (debounced on leave).
          Native: LayoutAnimation-driven width. Web: CSS transition. Reduced motion
          is honored from the system setting.
        </Text>
      </View>
      <View
        style={{
          height: 280,
          overflow: "hidden",
          borderRadius: uiTokens.radius.card,
        }}
      >
        <ModalBackdrop mode={mode}>
          <Surface mode={mode}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 24 }}
            >
              <Text style={{ color: palette.text, fontSize: 20 }}>
                Join HASHPASS
              </Text>
              <IconButton mode={mode} label="Close dialog">
                <Text style={{ color: palette.accent }}>×</Text>
              </IconButton>
            </View>
            <Text style={{ color: palette.muted }}>
              One modal surface. Blue scrim and web blur.
            </Text>
          </Surface>
        </ModalBackdrop>
      </View>
      <FormField
        mode={mode}
        label="Email address"
        placeholder="you@example.com"
        keyboardType="email-address"
      />
      <FormField
        mode={mode}
        label="Schedule send"
        value="2026-11-02T14:30"
        webInputType="datetime-local"
        webInputStep={60}
        accessibilityHint="Choose a local date and time."
      />
      <FormField
        mode={mode}
        label="Email address"
        value="invalid"
        error="Enter a valid email address."
      />
      <FormField
        mode={mode}
        label="Unavailable field"
        editable={false}
        value="Read only"
      />
      <View style={{ gap: uiTokens.space.sm }}>
        <SearchField
          mode={mode}
          leadingIcon={<Text style={{ color: palette.muted, fontSize: 20 }}>⌕</Text>}
          onLeadingIconPress={() => setSearchValue("Search suggestions opened")}
          leadingIconAccessibilityLabel="Open search suggestions"
          value={searchValue}
          onChangeText={setSearchValue}
          placeholder="Search events, passes, cities"
          accessibilityLabel="Search discovery"
          clearIcon={<Text style={{ color: palette.muted, fontSize: 20 }}>×</Text>}
          clearAccessibilityLabel="Clear search"
          onClear={() => setSearchValue("")}
        />
        <SearchField
          mode={mode}
          leadingIcon={<Text style={{ color: palette.muted, fontSize: 20 }}>⌕</Text>}
          value="Conference passes and city events"
          onChangeText={() => undefined}
          placeholder="Search events, passes, cities"
          accessibilityLabel="Search results"
          clearIcon={<Text style={{ color: palette.muted, fontSize: 20 }}>×</Text>}
          onClear={() => undefined}
        />
      </View>
      <View style={{ gap: uiTokens.space.md }}>
        <Text
          style={{
            color: palette.muted,
            fontSize: uiTokens.type.label,
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: 1,
          }}
        >
          HoverText truncation
        </Text>
        <View style={{ gap: uiTokens.space.sm, maxWidth: 260 }}>
          <HoverText
            mode={mode}
            numberOfLines={1}
            style={{ color: palette.text, fontSize: uiTokens.type.body }}
          >
            Short title fits
          </HoverText>
          <HoverText
            mode={mode}
            numberOfLines={1}
            style={{ color: palette.text, fontSize: uiTokens.type.body }}
          >
            A much longer translated event title that has to be clipped on one line
          </HoverText>
          <HoverText
            mode={mode}
            numberOfLines={2}
            style={{ color: palette.text, fontSize: uiTokens.type.body }}
          >
            A long translated description that wraps across two lines before it
            gets clipped and needs the full-content tooltip affordance to be
            readable in full
          </HoverText>
        </View>
        <Text style={{ color: palette.muted, fontSize: uiTokens.type.caption, lineHeight: 18 }}>
          Web: hover a clipped line for the native browser tooltip. Native:
          long-press a clipped line to reveal the full text.
        </Text>
      </View>
    </View>
  );
}

// A product skin swaps colour only; radius, height, states and focus stay shared.
const productSkin = (mode: ColorMode): ControlSkin =>
  mode === "dark"
    ? { fill: "#36C66B", onFill: "#062414", accent: "#7EE6A0", soft: "rgba(54, 198, 107, 0.12)", border: "#4B6B5C" }
    : { fill: "#36C66B", onFill: "#062414", accent: "#087A4A", soft: "rgba(54, 198, 107, 0.12)", border: "#9DBBA9" };

const meta = {
  title: "Design System/Foundations and Controls",
  component: Catalog,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
} satisfies Meta<typeof Catalog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Light: Story = { args: { mode: "light" } };
export const Dark: Story = { args: { mode: "dark" } };
export const Mobile: Story = {
  args: { mode: "light" },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
