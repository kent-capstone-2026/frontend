/**
 * IconButton — circular icon-only button for toolbars, headers and camera overlays. Always pass `label`.
 * Variants: soft (sunken paper, default) · primary (moss, stamped) · outline (ink, stamped) · ghost ·
 * glass (translucent paper for use over photos/camera). Sizes sm/md/lg = 36/44/52px.
 * Press: stamped variants sink 3px; others scale to .94.
 *
 * Design: components/actions/IconButton.jsx
 */
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { usePressState } from '../internal/usePressState';
import { Icon, type IconName } from './Icon';

export type IconButtonVariant = 'soft' | 'primary' | 'outline' | 'ghost' | 'glass';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  icon: IconName;
  /** Required accessible label */
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const SIZES = { sm: [36, 18], md: [44, 20], lg: [52, 24] } as const;

export function IconButton({ icon, label, variant = 'soft', size = 'md', disabled, style, ...rest }: IconButtonProps) {
  const t = useTheme();
  const { hovered, pressed, handlers } = usePressState(disabled);
  const [d, iconSize] = SIZES[size];
  const variants = {
    soft: { bg: t.colors.surface.sunken, hover: t.palette.paper[300], fg: t.palette.bark[800], border: 'transparent', stamp: null },
    primary: { bg: t.palette.moss[600], hover: t.palette.moss[500], fg: t.colors.text.onBrand, border: 'transparent', stamp: t.stamps.moss },
    outline: { bg: t.colors.surface.card, hover: t.palette.paper[50], fg: t.palette.bark[900], border: t.palette.bark[900], stamp: t.stamps.ink },
    ghost: { bg: 'transparent', hover: t.colors.surface.sunken, fg: t.palette.bark[800], border: 'transparent', stamp: null },
    glass: { bg: t.glass.surface, hover: t.glass.surfaceHover, fg: t.palette.bark[900], border: 'transparent', stamp: null },
  } as const;
  const v = variants[variant];
  const stamped = !!v.stamp && !disabled;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={size === 'sm' ? 4 : 0}
      {...handlers}
      {...rest}
      style={[
        {
          width: d,
          height: d,
          alignItems: 'center',
          justifyContent: 'center',
          alignSelf: 'flex-start',
          borderRadius: t.radius.pill,
          borderWidth: t.layout.borderWidth,
          borderColor: v.border,
          backgroundColor: disabled ? t.palette.paper[200] : hovered ? v.hover : v.bg,
          boxShadow: stamped && !pressed ? v.stamp : undefined,
          transform: pressed ? (stamped ? [{ translateY: t.stampHeight }] : [{ scale: 0.94 }]) : [{ translateY: 0 }],
          marginBottom: stamped ? t.stampHeight : 0,
        },
        style,
      ]}
    >
      <Icon name={icon} size={iconSize} color={disabled ? t.colors.text.subtle : v.fg} />
    </Pressable>
  );
}
