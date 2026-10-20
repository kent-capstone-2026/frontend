/**
 * Badge — small mono, uppercase status chip with the small leaf corner. Soft (tinted) or solid.
 * Tones: moss · clay (streaks) · ochre (rewards, 1st) · slate (new) · danger · neutral.
 *
 * Design: components/display/Badge.jsx
 */
import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../actions/Icon';
import { Text } from '../typography/Text';

export type BadgeTone = 'moss' | 'clay' | 'ochre' | 'slate' | 'danger' | 'neutral';

export interface BadgeProps {
  tone?: BadgeTone;
  variant?: 'soft' | 'solid';
  /** Leading Lucide icon (12px) */
  icon?: IconName;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ tone = 'moss', variant = 'soft', icon, children, style }: BadgeProps) {
  const t = useTheme();
  const tones: Record<BadgeTone, [soft: string, softFg: string, solid: string]> = {
    moss: [t.palette.moss[50], t.palette.moss[700], t.palette.moss[600]],
    clay: [t.palette.clay[50], t.palette.clay[600], t.palette.clay[500]],
    ochre: [t.palette.ochre[50], t.palette.ochre[600], t.palette.ochre[300]],
    slate: [t.colors.infoBg, t.palette.slate[700], t.palette.slate[500]],
    danger: [t.colors.dangerBg, t.colors.danger, t.colors.danger],
    neutral: [t.palette.paper[200], t.palette.bark[700], t.palette.bark[800]],
  };
  const [soft, softFg, solid] = tones[tone];
  const isSolid = variant === 'solid';
  const fg = isSolid ? (tone === 'ochre' ? t.palette.bark[900] : t.palette.paper[50]) : softFg;

  return (
    <View
      style={[
        { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4, height: 22, paddingHorizontal: 8, backgroundColor: isSolid ? solid : soft },
        t.cornerRadius.leafSm,
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={12} color={fg} /> : null}
      {typeof children === 'string' ? (
        <Text numberOfLines={1} style={{ fontFamily: t.font('mono', 'medium'), fontSize: 11, lineHeight: 13, letterSpacing: 0.66, textTransform: 'uppercase', color: fg }}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}
