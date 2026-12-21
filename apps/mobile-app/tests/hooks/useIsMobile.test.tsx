import { renderHook } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { useIsMobile } from '../../hooks/useIsMobile';

const originalPlatformOs = Object.getOwnPropertyDescriptor(Platform, 'OS');
const originalPlatformIsPad = Object.getOwnPropertyDescriptor(Platform, 'isPad');

function setNativePlatform(os: string, isPad = false) {
  Object.defineProperty(Platform, 'OS', { configurable: true, value: os });
  Object.defineProperty(Platform, 'isPad', { configurable: true, value: isPad });
}

afterEach(() => {
  if (originalPlatformOs) Object.defineProperty(Platform, 'OS', originalPlatformOs);
  if (originalPlatformIsPad) Object.defineProperty(Platform, 'isPad', originalPlatformIsPad);
  else Reflect.deleteProperty(Platform, 'isPad');
});

describe('useIsMobile on Apple devices', () => {
  it('keeps iPhone layouts mobile', () => {
    setNativePlatform('ios', false);
    expect(renderHook(() => useIsMobile()).result.current).toBe(true);
  });

  it('uses tablet layouts on iPad', () => {
    setNativePlatform('ios', true);
    expect(renderHook(() => useIsMobile()).result.current).toBe(false);
  });

  it('keeps Android devices on the native mobile layout', () => {
    setNativePlatform('android');
    expect(renderHook(() => useIsMobile()).result.current).toBe(true);
  });
});
