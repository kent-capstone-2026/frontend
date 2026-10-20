/**
 * Elevation, stamps and surface effects — ported from design-system/tokens/effects.css.
 * Values are React Native `boxShadow` strings (RN ≥ 0.76 / New Architecture, and react-native-web),
 * so they can be applied directly: `style={{ boxShadow: shadows.sm }}`.
 */
import { palette } from './colors';

/** Soft warm brown shadows for layering (never neutral grey). */
export const shadows = {
  xs: '0 1px 2px rgba(47,40,33,0.08)',
  sm: '0 1px 2px rgba(47,40,33,0.06), 0 2px 6px rgba(47,40,33,0.06)',
  md: '0 2px 4px rgba(47,40,33,0.05), 0 8px 20px rgba(47,40,33,0.09)',
  lg: '0 4px 8px rgba(47,40,33,0.06), 0 18px 40px rgba(47,40,33,0.14)',
  /** Book cover: spine inset lines + lift */
  cover: 'inset 3px 0 0 rgba(0,0,0,0.14), inset 5px 0 0 rgba(255,255,255,0.10), 0 2px 3px rgba(47,40,33,0.18), 0 8px 16px rgba(47,40,33,0.12)',
  /** Only on input and progress tracks */
  inset: 'inset 0 1px 2px rgba(47,40,33,0.10)',
  /** 3px ochre focus ring */
  focus: `0 0 0 3px ${palette.ochre[300]}`,
  none: 'none',
} as const;

/**
 * Stamp — a hard 3px bottom ledge in a darker tone for tactile, pressable, game-y surfaces
 * (buttons, answer tiles, FAB). Pressed elements sink 3px and lose the ledge.
 */
export const stamps = {
  ink: `0 3px 0 ${palette.bark[900]}`,
  moss: `0 3px 0 ${palette.moss[800]}`,
  clay: `0 3px 0 ${palette.clay[700]}`,
  ochre: `0 3px 0 ${palette.ochre[600]}`,
  paper: `0 3px 0 ${palette.paper[400]}`,
} as const;

/** Height of the stamp ledge in px; stamped elements reserve this as bottom margin. */
export const STAMP_HEIGHT = 3;

/**
 * Paper grain — a tileable noise PNG (assets/textures/grain.png) that stands in for the CSS
 * `--texture-grain` SVG filter. Render it with the <Grain /> component over page and hero surfaces.
 */
export const grainTexture = require('../../../assets/textures/grain.png');

/** Glass chrome over content: 72–86% paper. Native has no backdrop blur without expo-blur, so this is the fallback. */
export const glass = {
  surface: 'rgba(252,250,245,0.72)',
  surfaceHover: 'rgba(252,250,245,0.9)',
  chrome: 'rgba(252,250,245,0.86)',
} as const;
