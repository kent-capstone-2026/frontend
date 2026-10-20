/**
 * Checkbox — 22px rounded box; moss when on, tick springs in. Controlled (`checked`) or uncontrolled (`defaultChecked`).
 *
 * Design: components/forms/Checkbox.jsx
 */
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Icon } from '../actions/Icon';
import { Text } from '../typography/Text';

export interface CheckboxProps {
  label?: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Checkbox({ label, description, checked, defaultChecked, onChange, disabled, style }: CheckboxProps) {
  const t = useTheme();
  const [inner, setInner] = useState(!!defaultChecked);
  const on = checked ?? inner;
  const scale = useRef(new Animated.Value(on ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(scale, { toValue: on ? 1 : 0, duration: t.duration.base, easing: t.easing.spring, useNativeDriver: true }).start();
  }, [on, scale, t]);

  const toggle = () => {
    if (disabled) return;
    if (checked === undefined) setInner(!on);
    onChange?.(!on);
  };

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on, disabled: !!disabled }}
      accessibilityLabel={label}
      accessibilityHint={description}
      disabled={disabled}
      onPress={toggle}
      style={[{ flexDirection: 'row', gap: 12, alignItems: description ? 'flex-start' : 'center', opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 6,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: on ? t.palette.moss[600] : t.colors.surface.card,
          borderWidth: t.layout.borderWidth,
          borderColor: on ? t.palette.moss[600] : t.colors.border.strong,
        }}
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <Icon name="check" size={14} strokeWidth={3} color={t.palette.paper[50]} />
        </Animated.View>
      </View>
      {label || description ? (
        <View style={{ flex: 1, gap: 2 }}>
          {label ? <Text color="heading">{label}</Text> : null}
          {description ? (
            <Text variant="bodySm" color="muted">
              {description}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}
