/**
 * Radio — a radio group. Options are strings or `{ value, label, disabled }`; the moss dot springs in.
 *
 * Design: components/forms/Radio.jsx
 */
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Text } from '../typography/Text';

export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioProps {
  options: Array<string | RadioOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  direction?: 'row' | 'column';
  style?: StyleProp<ViewStyle>;
}

function Dot({ on }: { on: boolean }) {
  const t = useTheme();
  const scale = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(scale, { toValue: on ? 1 : 0, duration: t.duration.base, easing: t.easing.spring, useNativeDriver: true }).start();
  }, [on, scale, t]);
  return <Animated.View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.palette.moss[600], transform: [{ scale }] }} />;
}

export function Radio({ options, value, defaultValue, onChange, direction = 'column', style }: RadioProps) {
  const t = useTheme();
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;

  return (
    <View accessibilityRole="radiogroup" style={[{ flexDirection: direction, flexWrap: direction === 'row' ? 'wrap' : 'nowrap', gap: direction === 'row' ? 20 : 12 }, style]}>
      {options.map((o) => {
        const opt: RadioOption = typeof o === 'string' ? { value: o, label: o } : o;
        const on = current === opt.value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on, disabled: !!opt.disabled }}
            accessibilityLabel={opt.label}
            disabled={opt.disabled}
            onPress={() => {
              if (value === undefined) setInner(opt.value);
              onChange?.(opt.value);
            }}
            style={{ flexDirection: 'row', gap: 12, alignItems: 'center', opacity: opt.disabled ? 0.5 : 1 }}
          >
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: t.colors.surface.card,
                borderWidth: t.layout.borderWidth,
                borderColor: on ? t.palette.moss[600] : t.colors.border.strong,
              }}
            >
              <Dot on={on} />
            </View>
            <Text color="heading">{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
