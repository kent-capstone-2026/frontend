/**
 * Screen-size tokens. The design is mobile-first; wider screens get more gutter and a
 * capped content column rather than a different design.
 *
 * Minimum supported width is 360px (the smallest common modern phone). Narrower windows are
 * not a target: on web the page simply scrolls sideways instead of squashing.
 */
export const breakpoints = {
  /** Narrowest width the layouts are designed for. */
  min: 360,
  /** From here up: large phones in landscape, small tablets. */
  tablet: 600,
  /** From here up: tablets in landscape, laptops, desktop browsers. */
  desktop: 1024,
} as const;

export type Breakpoint = 'phone' | 'tablet' | 'desktop';

export function breakpointFor(width: number): Breakpoint {
  if (width >= breakpoints.desktop) return 'desktop';
  if (width >= breakpoints.tablet) return 'tablet';
  return 'phone';
}

/** Horizontal screen gutter per breakpoint (the design's --app-gutter is the phone value). */
export const gutters: Record<Breakpoint, number> = { phone: 20, tablet: 32, desktop: 40 };

/** Content column widths. `wide` is the design's --content-max. */
export const contentWidths = { narrow: 440, content: 720, wide: 1120 } as const;
export type ContentWidth = keyof typeof contentWidths | 'full';
