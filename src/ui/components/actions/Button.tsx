/**
 * Button — stamped pill: a hard 3px ledge that sinks when pressed. Use one primary per view.
 * Variants: primary (moss, main action) · secondary (clay, play/compete) · highlight (ochre, rewards) ·
 * outline (ink border) · ghost (no chrome). Sizes sm/md/lg = 36/44/54px. `fullWidth` for mobile CTAs.
 * `loading` swaps the leading icon for a spinner and ignores presses while keeping the variant's colours.
 * Copy: 1–3 words, verb-first, sentence case ("Scan shelf", "Add 5 to library").
 *
 * Design: components/actions/Button.jsx
 */
import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Spinner } from '../feedback/Spinner';
import { usePressState } from '../internal/usePressState';
import { Text } from '../typography/Text';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'highlight' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Lucide icon before the label */
  icon?: IconName;
  /** Lucide icon after the label */
  iconRight?: IconName;
  /** Stretch to the container width (mobile CTAs). Otherwise the button hugs its label. */
  fullWidth?: boolean;
  disabled?: boolean;
  /** Shows a spinner in place of the leading icon and ignores presses. */
  loading?: boolean;
  /** A string label (styled for you) or custom content. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const SIZES = {
  sm: { h: 36, px: 14, fs: 14, icon: 16, gap: 6 },
  md: { h: 44, px: 20, fs: 15, icon: 18, gap: 8 },
  lg: { h: 54, px: 26, fs: 17, icon: 20, gap: 10 },
} as const;

export function Button({ variant = 'primary', size = 'md', icon, iconRight, fullWidth, disabled, loading, children, style, ...rest }: ButtonProps) {
  const t = useTheme();
  const inert = disabled || loading;
  const { hovered, pressed, handlers } = usePressState(inert);
  const s = SIZES[size];
  const variants = {
    primary: { bg: t.palette.moss[600], hover: t.palette.moss[500], fg: t.colors.text.onBrand, stamp: t.stamps.moss, border: 'transparent' },
    secondary: { bg: t.palette.clay[500], hover: t.palette.clay[400], fg: t.colors.text.onBrand, stamp: t.stamps.clay, border: 'transparent' },
    highlight: { bg: t.palette.ochre[300], hover: t.palette.ochre[200], fg: t.palette.bark[900], stamp: t.stamps.ochre, border: 'transparent' },
    outline: { bg: t.colors.surface.card, hover: t.palette.paper[50], fg: t.palette.bark[900], stamp: t.stamps.ink, border: t.palette.bark[900] },
    ghost: { bg: 'transparent', hover: t.colors.surface.sunken, fg: t.colors.text.body, stamp: null, border: 'transparent' },
  } as const;
  const v = variants[variant];
  const stamped = !!v.stamp && !disabled;
  const fg = disabled ? t.colors.text.subtle : v.fg;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={inert}
      {...handlers}
      {...rest}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: s.gap,
          height: s.h,
          paddingHorizontal: s.px,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          backgroundColor: disabled ? t.palette.paper[200] : hovered ? v.hover : v.bg,
          borderWidth: t.layout.borderWidth,
          borderColor: disabled ? 'transparent' : v.border,
          borderRadius: t.radius.pill,
          boxShadow: stamped && !pressed ? v.stamp : undefined,
          transform: [{ translateY: stamped && pressed ? t.stampHeight : 0 }],
          marginBottom: stamped ? t.stampHeight : 0,
        },
        style,
      ]}
    >
      {loading ? (
        <Spinner size={s.icon} tone={fg === t.colors.text.onBrand ? 'onBrand' : 'ink'} accessibilityLabel="Working" />
      ) : icon ? (
        <Icon name={icon} size={s.icon} color={fg} />
      ) : null}
      {typeof children === 'string' ? (
        <Text numberOfLines={1} style={{ fontFamily: t.font('body', 'semibold'), fontSize: s.fs, lineHeight: Math.round(s.fs * 1.2), letterSpacing: -0.005 * s.fs, color: fg }}>
          {children}
        </Text>
      ) : (
        children
      )}
      {iconRight ? <Icon name={iconRight} size={s.icon} color={fg} /> : null}
    </Pressable>
  );
}
