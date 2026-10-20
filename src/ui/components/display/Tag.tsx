/**
 * Tag — pill chip for filters, tastes and shelves. Filled ink when `selected`; `onRemove` adds a trailing ×.
 *
 * Design: components/display/Tag.jsx
 */
import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../actions/Icon';
import { usePressState } from '../internal/usePressState';
import { Text } from '../typography/Text';

export interface TagProps {
  children?: ReactNode;
  selected?: boolean;
  onPress?: () => void;
  /** Shows a trailing × */
  onRemove?: () => void;
  /** Leading Lucide icon (15px) */
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function Tag({ children, selected, onPress, onRemove, icon, style }: TagProps) {
  const t = useTheme();
  const { hovered, handlers } = usePressState(!onPress);
  const fg = selected ? t.palette.paper[50] : t.colors.text.body;
  const base: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: t.radius.pill,
    borderWidth: t.layout.borderWidth,
    borderColor: selected ? t.palette.bark[900] : t.colors.border.default,
    backgroundColor: selected ? t.palette.bark[900] : hovered && onPress ? t.palette.paper[50] : t.colors.surface.card,
  };
  const content = (
    <>
      {icon ? <Icon name={icon} size={15} color={fg} /> : null}
      {typeof children === 'string' ? (
        <Text numberOfLines={1} style={{ fontFamily: t.font('body', 'medium'), fontSize: 14, lineHeight: 17, color: fg }}>
          {children}
        </Text>
      ) : (
        children
      )}
      {onRemove ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Remove" hitSlop={8} onPress={onRemove} style={{ opacity: 0.7, marginRight: -2 }}>
          <Icon name="x" size={14} color={fg} />
        </Pressable>
      ) : null}
    </>
  );
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" accessibilityState={{ selected: !!selected }} onPress={onPress} {...handlers} style={[base, style]}>
        {content}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{content}</View>;
}
