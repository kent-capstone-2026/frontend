/**
 * ProgressBar — reading progress and goals. Paper track with an inset shadow; the fill animates
 * with the slow ease-out. Tones: moss (default, reading) · clay · ochre · ink. Sizes sm/md/lg = 6/10/14px.
 *
 * Design: components/display/ProgressBar.jsx
 */
import { useEffect, useRef } from 'react';
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Text } from '../typography/Text';

export interface ProgressBarProps {
  value: number;
  /** Default 100 */
  max?: number;
  tone?: 'moss' | 'clay' | 'ochre' | 'ink';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  /** Shows the percentage in mono on the right */
  showValue?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ProgressBar({ value, max = 100, tone = 'moss', size = 'md', label, showValue, style }: ProgressBarProps) {
  const t = useTheme();
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const h = size === 'sm' ? 6 : size === 'lg' ? 14 : 10;
  const fill = { moss: t.palette.moss[500], clay: t.palette.clay[400], ochre: t.palette.ochre[300], ink: t.palette.bark[900] }[tone];
  const anim = useRef(new Animated.Value(pct)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: pct, duration: t.duration.slow, easing: t.easing.easeOut, useNativeDriver: false }).start();
  }, [anim, pct, t]);

  return (
    <View style={[{ gap: 6 }, style]}>
      {label || showValue ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
          <Text variant="bodySm" color="muted" numberOfLines={1} style={{ flexShrink: 1 }}>
            {label}
          </Text>
          {showValue ? (
            <Text variant="bodySm" color="heading" style={{ fontFamily: t.font('mono', 'medium') }}>
              {Math.round(pct)}%
            </Text>
          ) : null}
        </View>
      ) : null}
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max, now: value }}
        style={{ height: h, borderRadius: t.radius.pill, backgroundColor: t.palette.paper[200], overflow: 'hidden', boxShadow: t.shadows.inset }}
      >
        <Animated.View style={{ height: '100%', borderRadius: t.radius.pill, backgroundColor: fill, width: anim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }} />
      </View>
    </View>
  );
}
