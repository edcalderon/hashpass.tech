import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** Reads the operating-system motion preference and updates when it changes. */
export const useReducedMotionPreference = (): boolean => {
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    let mounted = true;
    const preference = AccessibilityInfo.isReduceMotionEnabled?.();
    if (preference && typeof preference.then === "function") {
      void preference
        .then((enabled) => {
          if (mounted) setReducedMotion(enabled);
        })
        .catch(() => undefined);
    }
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReducedMotion,
    );
    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  return reducedMotion;
};
