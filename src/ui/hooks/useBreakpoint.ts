/**
 * The current screen size as a breakpoint, re-rendering on rotation or window resize.
 *
 *   const { isPhone, gutter } = useBreakpoint();
 *   const columns = useResponsive({ phone: 1, tablet: 2, desktop: 3 });
 */
import { useWindowDimensions } from 'react-native';
import { breakpointFor, breakpoints, gutters, type Breakpoint } from '../theme/breakpoints';

export interface BreakpointInfo {
  width: number;
  height: number;
  breakpoint: Breakpoint;
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  /** Horizontal gutter for this size. */
  gutter: number;
  /** True below the 360px minimum; layouts make no promises there. */
  belowMinimum: boolean;
}

export function useBreakpoint(): BreakpointInfo {
  const { width, height } = useWindowDimensions();
  const breakpoint = breakpointFor(width);
  return {
    width,
    height,
    breakpoint,
    isPhone: breakpoint === 'phone',
    isTablet: breakpoint === 'tablet',
    isDesktop: breakpoint === 'desktop',
    gutter: gutters[breakpoint],
    belowMinimum: width < breakpoints.min,
  };
}

/** Pick a value per breakpoint; larger sizes fall back to the next smaller one given. */
export function useResponsive<T>(values: { phone: T; tablet?: T; desktop?: T }): T {
  const { breakpoint } = useBreakpoint();
  if (breakpoint === 'desktop') return values.desktop ?? values.tablet ?? values.phone;
  if (breakpoint === 'tablet') return values.tablet ?? values.phone;
  return values.phone;
}
