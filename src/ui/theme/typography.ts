/**
 * Type tokens — ported from design-system/tokens/typography.css.
 *
 * Fonts (Google Fonts substitutes, loaded by `useBookbindingFonts()` in `ui/fonts.ts`):
 *  - display: Young Serif — headlines, book titles, big numbers. Single weight, never bold.
 *  - body:    Bricolage Grotesque — UI text; 400 body, 600 labels/buttons.
 *  - mono:    IBM Plex Mono — eyebrows (11px, uppercase, +0.08em), scores, timers, page counts.
 *
 * Expo loads each weight as its own family name, so weight is selected through `font()` rather than `fontWeight`.
 */
import { Platform, type TextStyle } from 'react-native';

export type FontFamily = 'display' | 'body' | 'mono';
export type FontWeight = 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'black';

/** Registered family names per weight (see ui/fonts.ts). */
export const fontNames = {
  display: {
    regular: 'YoungSerif_400Regular',
  },
  body: {
    light: 'BricolageGrotesque_300Light',
    regular: 'BricolageGrotesque_400Regular',
    medium: 'BricolageGrotesque_500Medium',
    semibold: 'BricolageGrotesque_600SemiBold',
    bold: 'BricolageGrotesque_700Bold',
    black: 'BricolageGrotesque_800ExtraBold',
  },
  mono: {
    regular: 'IBMPlexMono_400Regular',
    medium: 'IBMPlexMono_500Medium',
    semibold: 'IBMPlexMono_600SemiBold',
  },
} as const;

const webFallback: Record<FontFamily, string> = {
  display: 'Georgia, "Times New Roman", serif',
  body: 'ui-sans-serif, system-ui, sans-serif',
  mono: 'ui-monospace, Menlo, monospace',
};

/**
 * Resolve a (family, weight) pair to a `fontFamily` value.
 * Display only ships one weight; other weights fall back to the nearest available one.
 */
export function font(family: FontFamily, weight: FontWeight = 'regular'): string {
  const table = fontNames[family] as Partial<Record<FontWeight, string>>;
  const name =
    table[weight] ??
    (weight === 'light' ? table.regular : undefined) ??
    (weight === 'bold' || weight === 'black' ? (table.semibold ?? table.regular) : undefined) ??
    table.regular!;
  return Platform.OS === 'web' ? `${name}, ${webFallback[family]}` : name;
}

export const fontSize = {
  '2xs': 11, xs: 12, sm: 14, base: 16, md: 18, lg: 22, xl: 28, '2xl': 36, '3xl': 48, '4xl': 64,
} as const;

/** Line-height multipliers (React Native wants absolute px, so roles below pre-multiply). */
export const lineHeight = { tight: 1.08, snug: 1.25, normal: 1.5, loose: 1.7 } as const;

/** Letter-spacing in em; multiply by the font size for `letterSpacing`. */
export const tracking = { tight: -0.02, normal: 0, wide: 0.08 } as const;

export type TypeRole = 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'bodySm' | 'label' | 'eyebrow' | 'numeral';

function role(family: FontFamily, weight: FontWeight, size: number, lh: number, extra: TextStyle = {}): TextStyle {
  return { fontFamily: font(family, weight), fontSize: size, lineHeight: Math.round(size * lh), ...extra };
}

/** Text roles — the `--type-*` shorthands. Use through `<Text variant="h2">` or spread into a style. */
export const type: Record<TypeRole, TextStyle> = {
  display: role('display', 'regular', fontSize['3xl'], lineHeight.tight, { letterSpacing: fontSize['3xl'] * tracking.tight }),
  h1: role('display', 'regular', fontSize['2xl'], lineHeight.tight, { letterSpacing: fontSize['2xl'] * tracking.tight }),
  h2: role('display', 'regular', fontSize.xl, lineHeight.snug),
  h3: role('body', 'semibold', fontSize.lg, lineHeight.snug),
  body: role('body', 'regular', fontSize.base, lineHeight.normal),
  bodySm: role('body', 'regular', fontSize.sm, lineHeight.normal),
  label: role('body', 'semibold', fontSize.sm, lineHeight.snug),
  eyebrow: role('mono', 'medium', fontSize['2xs'], lineHeight.snug, { letterSpacing: fontSize['2xs'] * tracking.wide, textTransform: 'uppercase' }),
  numeral: role('mono', 'semibold', fontSize.base, 1),
};
