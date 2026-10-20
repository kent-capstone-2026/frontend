/**
 * Spacing, radii and layout tokens — ported from design-system/tokens/spacing.css.
 * The space scale is the 4px grid and matches Tailwind's default numeric scale,
 * so `space[4]` === NativeWind `p-4` === 16px.
 */
export const space = {
  0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80,
} as const;

export const radius = {
  xs: 4,
  sm: 8,
  /** Inputs */
  md: 12,
  /** Cards */
  lg: 18,
  /** Dialogs */
  xl: 28,
  /** Buttons, tags, tracks */
  pill: 999,
} as const;

/** Per-corner radii as ready-to-spread style objects. */
export const cornerRadius = {
  /** Signature leaf corner (22/6/22/6): hero cards, scan FAB, badges, tooltips. Use at most one large leaf per screen. */
  leaf: { borderTopLeftRadius: 22, borderTopRightRadius: 6, borderBottomRightRadius: 22, borderBottomLeftRadius: 6 },
  /** Small leaf (14/4/14/4): badges, answer letter chips, tooltips */
  leafSm: { borderTopLeftRadius: 14, borderTopRightRadius: 4, borderBottomRightRadius: 14, borderBottomLeftRadius: 4 },
  /** Book cover: flat spine on the left (3/7/7/3) */
  cover: { borderTopLeftRadius: 3, borderTopRightRadius: 7, borderBottomRightRadius: 7, borderBottomLeftRadius: 3 },
} as const;

/** Leaf radii scaled to an arbitrary element size (used by Avatar and VerifiedMark). */
export function leafRadius(size: number, big = 0.34, small = 0.1) {
  const a = Math.round(size * big);
  const b = Math.round(size * small);
  return { borderTopLeftRadius: a, borderTopRightRadius: b, borderBottomRightRadius: a, borderBottomLeftRadius: b };
}

export const layout = {
  /** Minimum tap target */
  hitMin: 44,
  contentMax: 1120,
  /** Horizontal screen gutter on phones */
  appGutter: 20,
  /** Standard border weight */
  borderWidth: 1.5,
} as const;
