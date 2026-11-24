/**
 * Bookbinding theme — one object with every token, plus a provider/hook so screens and components
 * read tokens from context (which keeps the door open for accent overrides or a dark theme later).
 *
 * `useTheme()` works without a provider: it returns the default theme.
 */
import { createContext, createElement, useContext, type ReactNode } from 'react';
import { colors, palette, type Colors, type Palette, type Tone } from './colors';
import { cornerRadius, layout, leafRadius, radius, space } from './spacing';
import { STAMP_HEIGHT, glass, grainTexture, shadows, stamps } from './effects';
import { bezier, duration, easing, enterRise } from './motion';
import { font, fontNames, fontSize, lineHeight, tracking, type, type FontFamily, type FontWeight, type TypeRole } from './typography';
import { breakpointFor, breakpoints, contentWidths, gutters, type Breakpoint, type ContentWidth } from './breakpoints';

export const theme = {
  palette,
  colors,
  space,
  radius,
  cornerRadius,
  layout,
  shadows,
  stamps,
  stampHeight: STAMP_HEIGHT,
  glass,
  grainTexture,
  font,
  fontNames,
  fontSize,
  lineHeight,
  tracking,
  type,
  duration,
  bezier,
  easing,
  enterRise,
  breakpoints,
  gutters,
  contentWidths,
} as const;

export type Theme = typeof theme;

const ThemeContext = createContext<Theme>(theme);

export interface ThemeProviderProps {
  /** A full theme; build one with `{ ...theme, colors: { ...theme.colors, ... } }` for overrides. */
  value?: Theme;
  children?: ReactNode;
}

export function ThemeProvider({ value = theme, children }: ThemeProviderProps) {
  return createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

export {
  colors, palette, space, radius, cornerRadius, leafRadius, layout,
  shadows, stamps, STAMP_HEIGHT, glass, grainTexture,
  duration, bezier, easing, enterRise,
  font, fontNames, fontSize, lineHeight, tracking, type,
  breakpoints, breakpointFor, gutters, contentWidths,
};
export type { Colors, Palette, Tone, TypeRole, FontFamily, FontWeight, Breakpoint, ContentWidth };
