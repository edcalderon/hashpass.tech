import { useState, useEffect } from 'react';
import { Dimensions, Platform } from 'react-native';

export const useIsMobile = (breakpoint = 768): boolean => {
  // iPhone uses the mobile navigation at every orientation. iPad uses the
  // tablet layout so the persistent drawer can replace the phone dock.
  const nativeIsMobile = Platform.OS !== 'ios' || !Platform.isPad;
  const [isMobile, setIsMobile] = useState<boolean>(
    Platform.OS !== 'web' ? nativeIsMobile : Dimensions.get('window').width < breakpoint,
  );

  useEffect(() => {
    if (Platform.OS !== 'web') {
      setIsMobile(nativeIsMobile);
      return;
    }

    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < breakpoint);
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);
    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, [breakpoint, nativeIsMobile]);

  return isMobile;
};

export default useIsMobile;
