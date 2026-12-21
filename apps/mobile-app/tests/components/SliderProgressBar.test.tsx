/// <reference types="jest" />

import React from "react";
import { act, create } from "react-test-renderer";
import { SliderProgressBar } from "../../components/banner/SliderProgressBar";

describe("SliderProgressBar", () => {
  it("seeks to the tapped slide and exposes a usable selected tab target", () => {
    const onSegmentPress = jest.fn();
    const progress = { value: 0.42 } as any;
    let renderer!: ReturnType<typeof create>;

    act(() => {
      renderer = create(
        <SliderProgressBar
          count={3}
          activeIndex={0}
          progress={progress}
          onSegmentPress={onSegmentPress}
          accessibilityLabel="Hero slides"
          getSegmentAccessibilityLabel={(index) => `Show slide ${index + 1}`}
        />,
      );
    });

    expect(renderer.root.findByProps({ accessibilityRole: "tablist" }).props.accessibilityLabel).toBe("Hero slides");
    const segments = renderer.root.findAll(
      (node) => node.props.accessibilityRole === "tab",
    );
    expect(segments).toHaveLength(3);
    expect(segments[0].props.accessibilityState.selected).toBe(true);
    expect(segments[2].props.accessibilityState.selected).toBe(false);
    expect(segments[2].props.accessibilityLabel).toBe("Show slide 3");
    expect(segments[2].props.hitSlop).toMatchObject({ top: 21, bottom: 21 });

    act(() => segments[2].props.onPress());
    expect(onSegmentPress).toHaveBeenCalledTimes(1);
    expect(onSegmentPress).toHaveBeenCalledWith(2);

    act(() => {
      renderer.update(
        <SliderProgressBar
          count={3}
          activeIndex={2}
          progress={progress}
          onSegmentPress={onSegmentPress}
          accessibilityLabel="Hero slides"
          getSegmentAccessibilityLabel={(index) => `Show slide ${index + 1}`}
        />,
      );
    });
    expect(
      renderer.root
        .findAll((node) => node.props.accessibilityRole === "tab")
        .map((node) => node.props.accessibilityState.selected),
    ).toEqual([false, false, true]);
  });
});
