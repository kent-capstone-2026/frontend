/**
 * Switch — 48×28 pill toggle; the paper thumb springs across and the track turns moss.
 * Label sits on the left, switch on the right (settings rows).
 *
 * Design: components/forms/Switch.jsx
 */
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Text } from '../typography/Text';

export interface SwitchProps {
  label?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Switch({ label, checked, defaultChecked, onChange, disabled, style }: SwitchProps) {
  const t = useTheme();
  const [inner, setInner] = useState(!!defaultChecked);
  const on = checked ?? inner;
  const anim = useRef(new Animated.Value(on ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: on ? 1 : 0, duration: t.duration.base, easing: t.easing.spring, useNativeDriver: false }).start();
  }, [on, anim, t]);

  const toggle = () => {
    if (disabled) return;
    if (checked === undefined) setInner(!on);
    onChange?.(!on);
  };

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on, disabled: !!disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={toggle}
      style={[{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16, opacity: disabled ? 0.5 : 1 }, style]}
    >
      {label ? (
        <Text color="heading" style={{ flexShrink: 1 }}>
          {label}
        </Text>
      ) : null}
      <Animated.View
        style={{
          width: 48,
          height: 28,
          borderRadius: t.radius.pill,
          padding: 3,
          backgroundColor: anim.interpolate({ inputRange: [0, 1], outputRange: [t.palette.paper[300], t.palette.moss[600]] }),
        }}
      >
        <Animated.View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: t.palette.paper[50],
            boxShadow: t.shadows.sm,
            transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }],
          }}
        />
      </Animated.View>
    </Pressable>
  );
}
