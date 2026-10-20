/**
 * Select — a field that opens a list of options (there is no native <select> on mobile).
 * Looks like Input (46px, ink border + ochre ring while open) with a chevron. On phones the
 * list is a bottom sheet; on tablets and desktop it is a centred panel. The chosen option is
 * ticked in moss.
 *
 * Design: components/forms/Select.jsx
 */
import { useState } from 'react';
import { Modal, Pressable, ScrollView, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { useTheme } from '../../theme';
import { Icon } from '../actions/Icon';
import { usePressState } from '../internal/usePressState';
import { Text } from '../typography/Text';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  label?: string;
  hint?: string;
  error?: string;
  /** Strings or { value, label } objects */
  options: Array<string | SelectOption>;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
  style?: StyleProp<ViewStyle>;
}

function OptionRow({ opt, selected, onPress }: { opt: SelectOption; selected: boolean; onPress: () => void }) {
  const t = useTheme();
  const { hovered, pressed, handlers } = usePressState();
  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ selected }}
      onPress={onPress}
      {...handlers}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 14, borderRadius: t.radius.md, backgroundColor: hovered || pressed ? t.colors.surface.sunken : 'transparent' }}
    >
      <Text color={selected ? 'heading' : 'body'} style={{ flex: 1, fontFamily: t.font('body', selected ? 'semibold' : 'regular') }}>
        {opt.label}
      </Text>
      {selected ? <Icon name="check" size={18} color={t.palette.moss[600]} /> : null}
    </Pressable>
  );
}

export function Select({ label, hint, error, options, value, defaultValue, placeholder = 'Select…', disabled, onChange, style }: SelectProps) {
  const t = useTheme();
  const { height: windowHeight } = useWindowDimensions();
  const { isPhone: sheet } = useBreakpoint();
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const current = value ?? inner;
  const normalized: SelectOption[] = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const selected = normalized.find((o) => o.value === current);
  const border = error ? t.colors.danger : open ? t.palette.bark[900] : t.colors.border.default;

  const choose = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
    setOpen(false);
  };

  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? <Text variant="label">{label}</Text> : null}
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityValue={{ text: selected?.label }}
        accessibilityState={{ expanded: open, disabled: !!disabled }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={{
          height: 46,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: 16,
          paddingRight: 42,
          backgroundColor: disabled ? t.colors.surface.sunken : t.colors.surface.card,
          borderWidth: t.layout.borderWidth,
          borderColor: border,
          borderRadius: t.radius.md,
          boxShadow: open ? t.shadows.focus : undefined,
        }}
      >
        <Text numberOfLines={1} color={selected ? 'heading' : 'subtle'} style={{ flex: 1 }}>
          {selected?.label ?? placeholder}
        </Text>
        <View style={{ pointerEvents: 'none', position: 'absolute', right: 14 }}>
          <Icon name="chevron-down" size={18} color={t.palette.bark[700]} />
        </View>
      </Pressable>
      {error || hint ? (
        <Text variant="bodySm" color={error ? t.colors.danger : 'muted'} style={{ fontSize: 13 }}>
          {error ?? hint}
        </Text>
      ) : null}

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          accessibilityLabel="Close"
          onPress={() => setOpen(false)}
          style={{
            flex: 1,
            backgroundColor: t.colors.surface.overlay,
            justifyContent: sheet ? 'flex-end' : 'center',
            alignItems: sheet ? 'stretch' : 'center',
            padding: sheet ? 0 : 20,
          }}
        >
          <Pressable
            onPress={() => undefined}
            style={[
              { backgroundColor: t.colors.surface.card, boxShadow: t.shadows.lg, maxHeight: windowHeight * 0.7, paddingTop: 12, paddingHorizontal: 10, cursor: 'auto' },
              sheet
                ? { borderTopLeftRadius: t.radius.xl, borderTopRightRadius: t.radius.xl, paddingBottom: 32 }
                : { width: '100%', maxWidth: 480, borderRadius: t.radius.xl, paddingBottom: 12 },
            ]}
          >
            {sheet ? <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: t.palette.paper[300], marginBottom: 12 }} /> : null}
            {label ? (
              <Text variant="h3" style={{ paddingHorizontal: 14, marginBottom: 8 }}>
                {label}
              </Text>
            ) : null}
            <ScrollView bounces={false}>
              {normalized.map((opt) => (
                <OptionRow key={opt.value} opt={opt} selected={opt.value === current} onPress={() => choose(opt.value)} />
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
