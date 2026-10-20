/**
 * Card — base container surface. Warm white on paper, 18px radius, soft warm shadow, no border.
 * Variants: default · sunken · outline (ink border + stamp) · brand (moss) · clay · ochre — colour variants
 * carry the paper grain. `shape="leaf"` + a colour variant = the one hero card per screen.
 * `interactive` (or `onPress`) makes it pressable: lifts 2px with a larger shadow on hover, settles on press.
 *
 * Design: components/display/Card.jsx
 */
import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { usePressState } from '../internal/usePressState';
import { Grain } from './Grain';

export type CardVariant = 'default' | 'sunken' | 'outline' | 'brand' | 'clay' | 'ochre';

export interface CardProps {
  variant?: CardVariant;
  /** soft = 18px radius · leaf = 22/6 alternating corners (hero/feature cards only) */
  shape?: 'soft' | 'leaf';
  /** Padding in px. Default 20. */
  padding?: number;
  /** Pressable with hover lift. Implied by `onPress`. */
  interactive?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Foreground text colour that pairs with each Card variant (for children that need it). */
export function cardForeground(variant: CardVariant, t: ReturnType<typeof useTheme>): string {
  return variant === 'brand' || variant === 'clay' ? t.colors.text.onBrand : variant === 'ochre' ? t.palette.bark[900] : t.colors.text.body;
}

export function Card({ variant = 'default', shape = 'soft', padding = 20, interactive, onPress, accessibilityLabel, children, style }: CardProps) {
  const t = useTheme();
  const pressable = interactive || !!onPress;
  const { hovered, pressed, handlers } = usePressState(!pressable);
  const variants = {
    default: { bg: t.colors.surface.card, shadow: t.shadows.sm, border: 'transparent', grain: false },
    sunken: { bg: t.colors.surface.sunken, shadow: undefined, border: 'transparent', grain: false },
    outline: { bg: t.colors.surface.card, shadow: t.stamps.ink, border: t.palette.bark[900], grain: false },
    brand: { bg: t.palette.moss[600], shadow: t.shadows.md, border: 'transparent', grain: true },
    clay: { bg: t.palette.clay[500], shadow: t.shadows.md, border: 'transparent', grain: true },
    ochre: { bg: t.palette.ochre[200], shadow: t.shadows.sm, border: 'transparent', grain: true },
  } as const;
  const v = variants[variant];
  const corners: ViewStyle = shape === 'leaf' ? t.cornerRadius.leaf : { borderRadius: t.radius.lg };
  const lift = hovered && !pressed;

  const surface: ViewStyle = {
    backgroundColor: v.bg,
    borderWidth: t.layout.borderWidth,
    borderColor: v.border,
    padding,
    boxShadow: lift && variant !== 'outline' ? t.shadows.md : v.shadow,
    transform: [{ translateY: lift ? -2 : 0 }, { scale: pressed ? 0.985 : 1 }],
  };
  // Grain sits inside the border, so shrink its corners by the border width to stay inside the edge.
  const innerCorners: ViewStyle =
    shape === 'leaf'
      ? { borderTopLeftRadius: 20, borderTopRightRadius: 4, borderBottomRightRadius: 20, borderBottomLeftRadius: 4 }
      : { borderRadius: t.radius.lg - t.layout.borderWidth };
  const content = (
    <>
      {v.grain ? <Grain radius={innerCorners} /> : null}
      {children}
    </>
  );

  if (pressable) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        {...handlers}
        style={[surface, corners, style]}
      >
        {content}
      </Pressable>
    );
  }
  return <View style={[surface, corners, style]}>{content}</View>;
}
