import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Platform, Pressable, ScrollView, Text } from 'react-native';
import { SegmentedTabs } from '@hashpass/ui/primitives';

describe('SegmentedTabs', () => {
  it('keeps overflowing sections in an accessible horizontal scroll region', () => {
    const onChange = jest.fn();
    let view!: ReactTestRenderer;

    act(() => {
      view = create(
        <SegmentedTabs
          accessibilityLabel="Admin sections"
          scrollable
          value="passes"
          onChange={onChange}
          tabs={[
            { id: 'passes', label: 'Passes' },
            { id: 'settings', label: 'Settings' },
            { id: 'allies', label: 'Allies' },
            { id: 'codes', label: 'Codes' },
            { id: 'scan', label: 'Scan' },
          ]}
        />,
      );
    });

    const scrollRegion = view.root.findByType(ScrollView);
    expect(scrollRegion.props.horizontal).toBe(true);
    expect(scrollRegion.props.nestedScrollEnabled).toBe(true);
    expect(scrollRegion.props.directionalLockEnabled).toBe(true);
    expect(scrollRegion.props.scrollEventThrottle).toBe(16);
    expect(scrollRegion.props.accessibilityHint).toContain('Swipe horizontally');
    expect(scrollRegion.props.showsHorizontalScrollIndicator).toBe(Platform.OS === 'web');
    expect(view.root.findByProps({ accessibilityRole: 'tablist', accessibilityLabel: 'Admin sections' })).toBeTruthy();

    const settings = view.root.findAllByType(Pressable).find((tab) =>
      tab.findAllByType(Text).some((label) => label.props.children === 'Settings'),
    );
    expect(settings).toBeTruthy();
    act(() => settings?.props.onPress());
    expect(onChange).toHaveBeenCalledWith('settings');
    act(() => view.unmount());
  });
});
