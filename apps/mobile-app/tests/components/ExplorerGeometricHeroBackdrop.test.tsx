/// <reference types="jest" />

import React from "react";
import { act, create } from "react-test-renderer";
import ExplorerGeometricHeroBackdrop from "../../components/explorer/ExplorerGeometricHeroBackdrop";

jest.mock("../../hooks/useReducedMotionPreference", () => ({
  useReducedMotionPreference: () => true,
}));

describe("ExplorerGeometricHeroBackdrop", () => {
  it("renders an accessible decorative skyline and orbit without media", () => {
    let renderer!: ReturnType<typeof create>;
    act(() => {
      renderer = create(<ExplorerGeometricHeroBackdrop />);
    });
    const backdrop = renderer.root.findByProps({
      testID: "explorer-geometric-hero-backdrop",
    });

    expect(backdrop.props.accessibilityElementsHidden).toBe(true);
    expect(
      renderer.root.findByProps({
        testID: "explorer-geometric-hero-skyline",
      }).children,
    ).toHaveLength(13);
    expect(renderer.root.findAll((node) => String(node.type) === "Image")).toHaveLength(0);
    expect(renderer.root.findAll((node) => node.props.testID === "event-hero-stripe-fallback")).toHaveLength(0);
  });
});
