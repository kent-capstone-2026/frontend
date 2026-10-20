/**
 * Toast — a single notice. Tones: neutral (ink) · success (moss) · danger · reward (ochre: points, streaks).
 * Presentational only: place it in your own host (e.g. above the tab bar) and remove it after ~4s.
 *
 * Design: components/overlays/Toast.jsx
 */
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../actions/Icon';
import { Text } from '../typography/Text';

export type ToastTone = 'neutral' | 'success' | 'danger' | 'reward';

export interface ToastProps {
  tone?: ToastTone;
  icon?: IconName;
  title?: string;
  message?: string;
  /** Action label, e.g. "Undo" */
  action?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Toast({ tone = 'neutral', icon, title, message, action, onAction, style }: ToastProps) {
  const t = useTheme();
  const tones: Record<ToastTone, [bg: string, fg: string, accent: string]> = {
    neutral: [t.palette.bark[900], t.palette.paper[50], t.palette.ochre[300]],
    success: [t.palette.moss[700], t.palette.paper[50], t.palette.moss[200]],
    danger: [t.colors.danger, t.palette.paper[50], t.palette.clay[100]],
    reward: [t.palette.ochre[300], t.palette.bark[900], t.palette.bark[900]],
  };
  const [bg, fg, accent] = tones[tone];

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        { flexDirection: 'row', alignItems: 'center', gap: 12, maxWidth: 400, paddingTop: 12, paddingRight: 14, paddingBottom: 12, paddingLeft: 16, borderRadius: t.radius.lg, backgroundColor: bg, boxShadow: t.shadows.lg },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={accent} /> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        {title ? (
          <Text variant="label" style={{ color: fg }}>
            {title}
          </Text>
        ) : null}
        {message ? (
          <Text variant="bodySm" style={{ color: fg, opacity: 0.85 }}>
            {message}
          </Text>
        ) : null}
      </View>
      {action ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={6} style={{ paddingVertical: 6, paddingHorizontal: 4 }}>
          <Text style={{ fontFamily: t.font('body', 'semibold'), fontSize: 14, lineHeight: 17, color: accent }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
