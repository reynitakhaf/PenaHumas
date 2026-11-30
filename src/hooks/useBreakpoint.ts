import { useEffect, useState } from 'react';
import { BREAKPOINTS } from '../config/tokens';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';

export interface BreakpointInfo {
  device: DeviceType;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isWide: boolean;
  width: number;
  prefersReducedMotion: boolean;
  canHover: boolean;
}

function getDevice(width: number): DeviceType {
  if (width <= BREAKPOINTS.mobileMax) return 'mobile';
  if (width <= BREAKPOINTS.tabletMax) return 'tablet';
  return 'desktop';
}

export function useBreakpoint(): BreakpointInfo {
  const [state, setState] = useState<BreakpointInfo>(() => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const device = getDevice(width);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover)').matches;

    return {
      device,
      isMobile: device === 'mobile',
      isTablet: device === 'tablet',
      isDesktop: device === 'desktop',
      isWide: width >= BREAKPOINTS.wideMin,
      width,
      prefersReducedMotion,
      canHover,
    };
  });

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hoverQuery = window.matchMedia('(hover: hover)');

    const update = () => {
      const width = window.innerWidth;
      const device = getDevice(width);
      setState({
        device,
        isMobile: device === 'mobile',
        isTablet: device === 'tablet',
        isDesktop: device === 'desktop',
        isWide: width >= BREAKPOINTS.wideMin,
        width,
        prefersReducedMotion: motionQuery.matches,
        canHover: hoverQuery.matches,
      });
    };

    update();
    window.addEventListener('resize', update);
    motionQuery.addEventListener('change', update);
    hoverQuery.addEventListener('change', update);

    return () => {
      window.removeEventListener('resize', update);
      motionQuery.removeEventListener('change', update);
      hoverQuery.removeEventListener('change', update);
    };
  }, []);

  return state;
}
