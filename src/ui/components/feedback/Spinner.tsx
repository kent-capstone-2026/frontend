/**
 * Spinner — a calm rotating ring for "working" states: signing in, saving, loading a shelf.
 * Paper track with a moss arc by default; use `tone="onBrand"` on coloured surfaces and
 * `tone="ink"` inside outline buttons. Sizes sm 16 · md 24 · lg 36.
 *
 * On web the ring spins with a CSS keyframe animation (react-native-web compiles
 * `animationKeyframes` from StyleSheet.create); on native it is an Animated loop that
 * restarts itself from the completion callback.
 *
 * Intentional addition: the design system has no loading indicator; this follows its motion
 * rules (linear, unhurried, no bounce) and colour roles.
 */
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Text } from '../typography/Text';

export type SpinnerTone = 'moss' | 'clay' | 'ink' | 'onBrand';
export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps {
  size?: SpinnerSize | number;
  tone?: SpinnerTone;
  /** Text shown beside the ring, e.g. "Signing in…" */
  label?: string;
  /** Accessible description. Defaults to the label or "Loading". */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const SIZES: Record<SpinnerSize, number> = { sm: 16, md: 24, lg: 36 };
const TURN_MS = 900;

// Web only: a CSS animation, so the ring keeps turning without any JavaScript involved.
const webSpin =
  Platform.OS === 'web'
    ? StyleSheet.create({
        ring: {
          // Keyframe values are plain CSS (the keyframe compiler does not expand RN transform arrays).
          animationKeyframes: [{ from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } }],
          animationDuration: `${TURN_MS}ms`,
          animationIterationCount: 'infinite',
          animationTimingFunction: 'linear',
        } as unknown as ViewStyle,
      }).ring
    : null;

function useNativeSpin(): Animated.Value {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let mounted = true;
    const turn = () => {
      spin.setValue(0);
      Animated.timing(spin, { toValue: 1, duration: TURN_MS, easing: Easing.linear, useNativeDriver: true }).start(({ finished }) => {
        if (finished && mounted) turn();
      });
    };
    turn();
    return () => {
      mounted = false;
      spin.stopAnimation();
    };
  }, [spin]);
  return spin;
}

export function Spinner({ size = 'md', tone = 'moss', label, accessibilityLabel, style }: SpinnerProps) {
  const t = useTheme();
  const spin = useNativeSpin();
  const d = typeof size === 'number' ? size : SIZES[size];
  const stroke = Math.max(2, Math.round(d / 8));
  const [track, arc] = {
    moss: [t.palette.paper[300], t.palette.moss[600]],
    clay: [t.palette.paper[300], t.palette.clay[500]],
    ink: [t.palette.paper[300], t.palette.bark[900]],
    onBrand: ['rgba(255,252,246,0.3)', t.colors.text.onBrand],
  }[tone];
  const ring: ViewStyle = { width: d, height: d, borderRadius: d / 2, borderWidth: stroke, borderColor: track, borderTopColor: arc };

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? label ?? 'Loading'}
      accessibilityState={{ busy: true }}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}
    >
      {Platform.OS === 'web' ? (
        <View style={[ring, webSpin]} />
      ) : (
        <Animated.View style={[ring, { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]} />
      )}
      {label ? (
        <Text variant="bodySm" color={tone === 'onBrand' ? 'onBrand' : 'muted'}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}
