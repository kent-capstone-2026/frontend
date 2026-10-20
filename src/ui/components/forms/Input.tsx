/**
 * Input — labelled text field; ink border + ochre ring on focus; `error` replaces the hint and tints it.
 * Sizes sm/md/lg = 38/46/54px. Accepts every TextInput prop (`onChangeText`, `secureTextEntry`, `multiline`, …).
 *
 * Design: components/forms/Input.jsx
 */
import { useState } from 'react';
import { Platform, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../actions/Icon';
import { Text } from '../typography/Text';

export interface InputProps extends Omit<TextInputProps, 'style' | 'editable'> {
  label?: string;
  hint?: string;
  /** Error message; turns border + hint to danger */
  error?: string;
  /** Leading Lucide icon */
  icon?: IconName;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** Outer container style */
  style?: StyleProp<ViewStyle>;
  /** Style for the TextInput itself */
  inputStyle?: StyleProp<TextStyle>;
}

const HEIGHTS = { sm: 38, md: 46, lg: 54 } as const;
// react-native-web draws the browser focus outline; the design uses the ochre ring instead.
const noOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

export function Input({ label, hint, error, icon, disabled, size = 'md', style, inputStyle, onFocus, onBlur, multiline, ...rest }: InputProps) {
  const t = useTheme();
  const [focus, setFocus] = useState(false);
  const h = HEIGHTS[size];
  const border = error ? t.colors.danger : focus ? t.palette.bark[900] : t.colors.border.default;

  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? <Text variant="label">{label}</Text> : null}
      <View style={{ justifyContent: 'center' }}>
        {icon ? (
          <View style={{ pointerEvents: "none",  position: 'absolute', left: 14, top: multiline ? 14 : (h - 18) / 2, zIndex: 1 }}>
            <Icon name={icon} size={18} color={t.colors.text.subtle} />
          </View>
        ) : null}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          editable={!disabled}
          multiline={multiline}
          placeholderTextColor={t.colors.text.subtle}
          onFocus={(e) => {
            setFocus(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            onBlur?.(e);
          }}
          {...rest}
          style={[
            t.type.body,
            {
              height: multiline ? undefined : h,
              minHeight: multiline ? h * 2 : undefined,
              paddingVertical: multiline ? 12 : 0,
              paddingLeft: icon ? 42 : 16,
              paddingRight: 16,
              color: t.colors.text.heading,
              backgroundColor: disabled ? t.colors.surface.sunken : t.colors.surface.card,
              borderWidth: t.layout.borderWidth,
              borderColor: border,
              borderRadius: t.radius.md,
              boxShadow: focus ? t.shadows.focus : t.shadows.inset,
              textAlignVertical: multiline ? 'top' : 'center',
            },
            noOutline,
            inputStyle,
          ]}
        />
      </View>
      {error || hint ? (
        <Text variant="bodySm" color={error ? t.colors.danger : 'muted'} style={{ fontSize: 13 }}>
          {error ?? hint}
        </Text>
      ) : null}
    </View>
  );
}
