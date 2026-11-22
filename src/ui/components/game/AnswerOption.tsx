/**
 * AnswerOption — full-width tactile answer tile for daily trivia; the `state` drives the reveal:
 * idle → selected (ochre) → correct (moss) / wrong (clay); dimmed for the other options after reveal.
 * Stamped like a button: sinks 3px on press.
 *
 * Intentional addition: `revealed` (moss outline, letter kept, no check) shows the right answer
 * when the player didn't pick it, e.g. after the time ran out, so it doesn't read as their pick.
 *
 * Design: components/game/AnswerOption.jsx
 */
import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Icon } from '../actions/Icon';
import { usePressState } from '../internal/usePressState';
import { Text } from '../typography/Text';

export type AnswerState = 'idle' | 'selected' | 'correct' | 'revealed' | 'wrong' | 'dimmed';

export interface AnswerOptionProps {
  /** A/B/C/D chip label */
  letter?: string;
  children?: ReactNode;
  state?: AnswerState;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AnswerOption({ letter, children, state = 'idle', onPress, disabled, style }: AnswerOptionProps) {
  const t = useTheme();
  const { pressed, handlers } = usePressState(disabled);
  const states: Record<AnswerState, { bg: string; border: string; stamp?: string; fg: string; chip: string }> = {
    idle: { bg: t.colors.surface.card, border: t.palette.bark[900], stamp: t.stamps.ink, fg: t.colors.text.heading, chip: t.palette.paper[200] },
    selected: { bg: t.palette.ochre[100], border: t.palette.bark[900], stamp: t.stamps.ink, fg: t.colors.text.heading, chip: t.palette.ochre[300] },
    correct: { bg: t.palette.moss[600], border: t.palette.moss[800], stamp: t.stamps.moss, fg: t.colors.text.onBrand, chip: t.palette.moss[400] },
    revealed: { bg: t.palette.moss[50], border: t.palette.moss[600], stamp: undefined, fg: t.palette.moss[800], chip: t.palette.moss[100] },
    wrong: { bg: t.palette.clay[50], border: t.palette.clay[500], stamp: `0 3px 0 ${t.palette.clay[500]}`, fg: t.palette.clay[700], chip: t.palette.clay[100] },
    dimmed: { bg: t.colors.surface.card, border: t.colors.border.default, stamp: undefined, fg: t.colors.text.subtle, chip: t.palette.paper[200] },
  };
  const s = states[state];
  const icon = state === 'correct' ? 'check' : state === 'wrong' ? 'x' : null;
  const chipFg = state === 'correct' || state === 'revealed' ? t.palette.moss[800] : t.palette.bark[900];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, selected: state === 'selected' }}
      disabled={disabled}
      onPress={onPress}
      {...handlers}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          alignSelf: 'stretch',
          minHeight: 60,
          paddingTop: 10,
          paddingRight: 16,
          paddingBottom: 10,
          paddingLeft: 10,
          marginBottom: t.stampHeight,
          backgroundColor: s.bg,
          borderWidth: t.layout.borderWidth,
          borderColor: s.border,
          borderRadius: t.radius.lg,
          boxShadow: pressed ? undefined : s.stamp,
          transform: [{ translateY: pressed && s.stamp ? t.stampHeight : 0 }],
        },
        style,
      ]}
    >
      <View style={[{ width: 38, height: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: s.chip }, t.cornerRadius.leafSm]}>
        {icon ? (
          <Icon name={icon} size={18} strokeWidth={2.5} color={chipFg} />
        ) : (
          <Text style={{ fontFamily: t.font('mono', 'semibold'), fontSize: 14, lineHeight: 16, color: chipFg }}>{letter}</Text>
        )}
      </View>
      {typeof children === 'string' ? (
        <Text style={{ flex: 1, fontFamily: t.font('body', 'medium'), fontSize: 16, lineHeight: 21, color: s.fg }}>{children}</Text>
      ) : (
        <View style={{ flex: 1 }}>{children}</View>
      )}
    </Pressable>
  );
}
