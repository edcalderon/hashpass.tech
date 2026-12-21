import React, { useEffect, useState } from "react";
import { AppState, StyleSheet, View } from "react-native";
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { uiPalette, uiTokens } from "@hashpass/ui/tokens";
import { useReducedMotionPreference } from "../../hooks/useReducedMotionPreference";

const SKYLINE_HEIGHTS = [38, 54, 33, 68, 45, 79, 50, 62, 36, 72, 44, 58, 34];
const heroPalette = uiPalette("dark");
const heroCyan = uiTokens.feature.cyan;
const heroRed = uiTokens.feature.red;

const ORBIT_NODES = [
  { top: "8%", left: "47%", color: heroCyan },
  { top: "24%", left: "83%", color: heroRed },
  { top: "64%", left: "91%", color: heroCyan },
  { top: "90%", left: "54%", color: heroRed },
  { top: "72%", left: "12%", color: heroCyan },
  { top: "32%", left: "4%", color: heroRed },
] as const;

/** Lightweight abstract motion for the global partner hero; contains no media requests. */
export default function ExplorerGeometricHeroBackdrop() {
  const reducedMotion = useReducedMotionPreference();
  const [appIsActive, setAppIsActive] = useState(
    AppState.currentState === "active",
  );
  const orbitProgress = useSharedValue(0);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      setAppIsActive(state === "active");
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (reducedMotion || !appIsActive) {
      cancelAnimation(orbitProgress);
      orbitProgress.value = 0;
      return;
    }

    orbitProgress.value = withRepeat(
      withTiming(1, {
        duration: 56_000,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
    return () => cancelAnimation(orbitProgress);
  }, [appIsActive, orbitProgress, reducedMotion]);

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${orbitProgress.value * 360}deg` }],
  }));

  return (
    <View
      testID="explorer-geometric-hero-backdrop"
      style={styles.canvas}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.nightGlow} />
      <View style={styles.redGlow} />
      <View style={styles.cyanGlow} />

      <View style={styles.orbitHalo} />
      <View style={[styles.orbit, orbitStyle]}>
        <View style={styles.orbitInner} />
        <View style={styles.orbitCore} />
        {ORBIT_NODES.map((node, index) => (
          <View
            key={`${node.color}-${index}`}
            style={[
              styles.orbitNode,
              { top: node.top, left: node.left, backgroundColor: node.color },
            ]}
          />
        ))}
      </View>

      <View style={styles.crossBeam} />
      <View testID="explorer-geometric-hero-skyline" style={styles.skyline}>
        {SKYLINE_HEIGHTS.map((height, index) => (
          <View
            key={`${height}-${index}`}
            style={[
              styles.building,
              {
                left: `${index * 7.75}%`,
                width: index % 3 === 1 ? "6.3%" : "5.1%",
                height: `${height}%`,
                borderTopColor: index % 4 === 0 ? "#F04C59" : "#4AD7D5",
              },
            ]}
          >
            <View style={styles.buildingEdge} />
            {index % 2 === 0 ? <View style={styles.buildingWindow} /> : null}
            {index % 3 === 0 ? (
              <View style={[styles.buildingWindow, styles.secondWindow]} />
            ) : null}
          </View>
        ))}
      </View>

      <View style={styles.foregroundLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    backgroundColor: heroPalette.canvas,
  },
  nightGlow: {
    position: "absolute",
    width: 620,
    height: 460,
    top: -260,
    left: -100,
    borderRadius: uiTokens.radius.circle,
    backgroundColor: heroCyan,
    opacity: 0.7,
  },
  redGlow: {
    position: "absolute",
    width: 540,
    height: 540,
    top: -230,
    right: -130,
    borderRadius: uiTokens.radius.circle,
    backgroundColor: heroRed,
    opacity: 0.2,
  },
  cyanGlow: {
    position: "absolute",
    width: 300,
    height: 300,
    right: "14%",
    top: "4%",
    borderRadius: uiTokens.radius.circle,
    backgroundColor: heroCyan,
    opacity: 0.15,
  },
  orbitHalo: {
    position: "absolute",
    top: -230,
    right: -130,
    width: 430,
    height: 430,
    borderRadius: uiTokens.radius.circle,
    borderWidth: 1,
    borderColor: heroPalette.accent,
    opacity: 0.18,
  },
  orbit: {
    position: "absolute",
    top: -218,
    right: -116,
    width: 400,
    height: 400,
    borderRadius: uiTokens.radius.circle,
    borderWidth: 1,
    borderColor: heroPalette.accent,
    opacity: 0.38,
    borderStyle: "dashed",
  },
  orbitInner: {
    position: "absolute",
    top: 43,
    left: 43,
    right: 43,
    bottom: 43,
    borderRadius: uiTokens.radius.circle,
    borderWidth: 1,
    borderColor: heroPalette.muted,
    opacity: 0.16,
  },
  orbitCore: {
    position: "absolute",
    top: 112,
    left: 112,
    width: 174,
    height: 174,
    borderRadius: uiTokens.radius.circle,
    borderWidth: 1,
    borderColor: heroRed,
    opacity: 0.34,
  },
  orbitNode: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: uiTokens.radius.circle,
    borderWidth: 2,
    borderColor: heroPalette.onAccent,
  },
  crossBeam: {
    position: "absolute",
    top: "35%",
    right: "2%",
    width: "48%",
    height: 1,
    backgroundColor: heroCyan,
    opacity: 0.16,
    transform: [{ rotate: "-18deg" }],
  },
  skyline: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "43%",
    overflow: "hidden",
  },
  building: {
    position: "absolute",
    bottom: 0,
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderLeftWidth: 1,
    borderRightColor: heroPalette.accent,
    borderLeftColor: heroPalette.accent,
    backgroundColor: heroPalette.surface,
    opacity: 0.7,
  },
  buildingEdge: {
    position: "absolute",
    top: 7,
    left: "22%",
    right: "22%",
    height: 2,
    backgroundColor: heroCyan,
    opacity: 0.34,
  },
  buildingWindow: {
    position: "absolute",
    top: "42%",
    left: "22%",
    width: "56%",
    height: 2,
    backgroundColor: heroCyan,
    opacity: 0.24,
  },
  secondWindow: {
    top: "67%",
    backgroundColor: heroRed,
    opacity: 0.2,
  },
  foregroundLine: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 1,
    backgroundColor: heroCyan,
    opacity: 0.32,
  },
});
