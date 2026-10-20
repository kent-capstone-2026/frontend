/**
 * Tooltip — ink bubble with the small leaf corner above (or below) its child.
 * Shows on hover (web) and on long-press (touch), or force it with `open`.
 * The bubble is positioned inside the wrapper, so a parent with `overflow: 'hidden'` will clip it.
 *
 * Design: components/overlays/Tooltip.jsx
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Text } from '../typography/Text';

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: 'top' | 'bottom';
  /** Force open (controlled) */
  open?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Tooltip({ content, children, placement = 'top', open, style }: TooltipProps) {
  const t = useTheme();
  const [hover, setHover] = useState(false);
  const [held, setHeld] = useState(false);
  const [bubbleWidth, setBubbleWidth] = useState(0);
  const show = open ?? (hover || held);
  const anim = useRef(new Animated.Value(show ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: show ? 1 : 0, duration: t.duration.fast, easing: t.easing.easeOut, useNativeDriver: true }).start();
  }, [show, anim, t]);

  const rise = placement === 'bottom' ? -4 : 4;
  const position: ViewStyle = placement === 'bottom' ? { top: '100%', marginTop: 8 } : { bottom: '100%', marginBottom: 8 };

  return (
    <Pressable
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onLongPress={() => setHeld(true)}
      onPressOut={() => setHeld(false)}
      delayLongPress={250}
      style={[{ alignSelf: 'flex-start' }, style]}
    >
      {children}
      <Animated.View
        accessibilityRole="text"
        accessibilityElementsHidden={!show}
        onLayout={(e) => setBubbleWidth(e.nativeEvent.layout.width)}
        style={[
          {
            pointerEvents: 'none',
            position: 'absolute',
            left: '50%',
            zIndex: 50,
            paddingVertical: 7,
            paddingHorizontal: 10,
            backgroundColor: t.palette.bark[900],
            boxShadow: t.shadows.md,
            opacity: anim,
            transform: [{ translateX: -bubbleWidth / 2 }, { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] }) }],
          },
          t.cornerRadius.leafSm,
          position,
        ]}
      >
        {typeof content === 'string' ? (
          <Text numberOfLines={1} style={{ fontFamily: t.font('body', 'medium'), fontSize: 13, lineHeight: 16, color: t.palette.paper[50] }}>
            {content}
          </Text>
        ) : (
          content
        )}
      </Animated.View>
    </Pressable>
  );
}
