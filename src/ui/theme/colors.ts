/**
 * Bookbinding colour tokens — ported from design-system/tokens/colors.css.
 * Palette = raw scales; `colors` = semantic aliases screens and components should use.
 * Warm neutrals only: there is no pure grey or pure black anywhere in the system.
 */
export const palette = {
  /** Paper — warm off-white neutrals (backgrounds) */
  paper: { 50: '#FCFAF5', 100: '#F6F0E4', 200: '#EDE4D3', 300: '#DDD0B9', 400: '#C4B497' },
  /** Bark — warm brown-black neutrals (text, ink) */
  bark: { 300: '#A89A83', 400: '#8A7C66', 500: '#6E6150', 600: '#574C3F', 700: '#433A30', 800: '#2F2821', 900: '#211C17' },
  /** Moss — primary (main actions, selection, reading progress) */
  moss: { 50: '#EEF2E6', 100: '#DCE5CC', 200: '#BCCDA0', 300: '#98B173', 400: '#76944F', 500: '#5C7A3A', 600: '#4A6530', 700: '#3A5026', 800: '#2B3C1C' },
  /** Clay — terracotta secondary (play, competition) */
  clay: { 50: '#FBEEE7', 100: '#F5D8C8', 200: '#EBB598', 300: '#DE8F68', 400: '#CF7147', 500: '#B85A33', 600: '#964727', 700: '#73361E' },
  /** Ochre — highlight, rewards, streaks, focus ring */
  ochre: { 50: '#FBF3DF', 100: '#F5E3B5', 200: '#EDCD80', 300: '#E3B552', 400: '#D39D2E', 500: '#AE7E1F', 600: '#835E17' },
  /** Supporting — book covers, charts, avatars only */
  slate: { 100: '#DCE6E7', 300: '#8FAAAE', 500: '#4E7278', 700: '#2F4A4F' },
  berry: { 100: '#EFDCE0', 300: '#B98592', 500: '#7D4656', 700: '#532C38' },
} as const;

export const colors = {
  /** Semantic status colours */
  success: palette.moss[500],
  successBg: palette.moss[50],
  warning: palette.ochre[500],
  warningBg: palette.ochre[50],
  danger: '#A63D2A',
  dangerBg: '#F8E3DC',
  info: palette.slate[500],
  infoBg: '#E6EEEF',

  surface: {
    page: palette.paper[100],
    card: '#FFFCF6',
    sunken: palette.paper[200],
    raised: '#FFFFFF',
    inverse: palette.bark[900],
    brand: palette.moss[600],
    overlay: 'rgba(33,28,23,0.48)',
    /** Tab bar / chrome over content (86% paper; pair with a blur where available) */
    glass: 'rgba(252,250,245,0.86)',
  },

  text: {
    heading: palette.bark[900],
    body: palette.bark[800],
    muted: palette.bark[600],
    subtle: palette.bark[500],
    inverse: palette.paper[50],
    onBrand: '#FFFCF6',
    link: palette.moss[600],
    linkHover: palette.moss[800],
  },

  border: {
    subtle: palette.paper[200],
    default: palette.paper[300],
    strong: palette.bark[300],
    ink: palette.bark[900],
  },

  accent: {
    primary: palette.moss[600],
    primaryHover: palette.moss[700],
    primaryPress: palette.moss[800],
    secondary: palette.clay[500],
    secondaryHover: palette.clay[600],
    highlight: palette.ochre[300],
    focusRing: palette.ochre[300],
  },
} as const;

export type Palette = typeof palette;
export type Colors = typeof colors;
/** The five hues used for avatars, covers and charts. */
export type Tone = 'moss' | 'clay' | 'ochre' | 'slate' | 'berry';
