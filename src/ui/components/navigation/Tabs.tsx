/**
 * Tabs — switch between sibling views. `segmented` (sunken pill track, 2–4 short options) or
 * `underline` (clay underline, for shelves with counts). Controlled (`value`) or uncontrolled.
 *
 * Design: components/navigation/Tabs.jsx
 */
import { useState } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Text } from '../typography/Text';

export interface TabItem {
  value: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  items: Array<string | TabItem>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  variant?: 'segmented' | 'underline';
  /** Stretch across the container, sharing width equally */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Tabs({ items, value, defaultValue, onChange, variant = 'segmented', fullWidth, style }: TabsProps) {
  const t = useTheme();
  const normalized: TabItem[] = items.map((it) => (typeof it === 'string' ? { value: it, label: it } : it));
  const [inner, setInner] = useState(defaultValue ?? normalized[0]?.value);
  const current = value ?? inner;
  const seg = variant === 'segmented';

  const pick = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };

  return (
    <View
      accessibilityRole="tablist"
      style={[
        {
          flexDirection: 'row',
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          gap: seg ? 2 : 24,
          padding: seg ? 4 : 0,
          borderRadius: seg ? t.radius.pill : 0,
          backgroundColor: seg ? t.colors.surface.sunken : 'transparent',
          borderBottomWidth: seg ? 0 : t.layout.borderWidth,
          borderBottomColor: t.colors.border.default,
        },
        style,
      ]}
    >
      {normalized.map((o) => {
        const on = o.value === current;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => pick(o.value)}
            style={
              seg
                ? {
                    flex: fullWidth ? 1 : undefined,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 36,
                    paddingHorizontal: fullWidth ? 6 : 16,
                    borderRadius: t.radius.pill,
                    backgroundColor: on ? t.colors.surface.card : 'transparent',
                    boxShadow: on ? t.shadows.sm : undefined,
                  }
                : {
                    flex: fullWidth ? 1 : undefined,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 42,
                    marginBottom: -t.layout.borderWidth,
                    borderBottomWidth: 2.5,
                    borderBottomColor: on ? t.palette.clay[500] : 'transparent',
                  }
            }
          >
            <Text numberOfLines={1} style={{ fontFamily: t.font('body', 'semibold'), fontSize: seg ? 14 : 15, lineHeight: seg ? 17 : 18, color: on ? t.colors.text.heading : t.colors.text.muted }}>
              {o.label}
            </Text>
            {o.count != null ? (
              <Text style={{ marginLeft: 6, fontFamily: t.font('mono'), fontSize: 12, lineHeight: 15, color: t.colors.text.subtle }}>{o.count}</Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
