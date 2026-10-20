/**
 * LeaderboardRow — rank medal, avatar (ochre ring for 1st), name, detail line, points and delta (▲/▼).
 * `isYou` tints the row moss.
 *
 * Design: components/game/LeaderboardRow.jsx
 */
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Avatar } from '../display/Avatar';
import { Text } from '../typography/Text';

export interface LeaderboardRowProps {
  rank: number;
  name: string;
  points: number;
  /** Secondary line, e.g. "14 books · 6 day streak" */
  detail?: string;
  /** Points change since yesterday */
  delta?: number;
  /** Highlights the row in moss tint */
  isYou?: boolean;
  avatarSrc?: string;
  style?: StyleProp<ViewStyle>;
}

/** 12345 → "12,345" without relying on Intl. */
export function formatPoints(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function LeaderboardRow({ rank, name, points, detail, delta, isYou, avatarSrc, style }: LeaderboardRowProps) {
  const t = useTheme();
  const medal: Record<number, string> = { 1: t.palette.ochre[300], 2: t.palette.paper[300], 3: t.palette.clay[200] };
  const medalBg = medal[rank];

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingVertical: 10,
          paddingHorizontal: 14,
          borderRadius: t.radius.md,
          backgroundColor: isYou ? t.palette.moss[50] : 'transparent',
          boxShadow: isYou ? `inset 0 0 0 1.5px ${t.palette.moss[200]}` : undefined,
        },
        style,
      ]}
    >
      <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: medalBg ?? 'transparent' }}>
        <Text style={{ fontFamily: t.font('mono', 'semibold'), fontSize: 13, lineHeight: 15, color: medalBg ? t.palette.bark[900] : t.colors.text.subtle }}>{rank}</Text>
      </View>
      <Avatar name={name} src={avatarSrc} size={36} ring={rank === 1} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="label" numberOfLines={1} style={{ fontSize: 15, lineHeight: 19 }}>
          {name}
          {isYou ? <Text variant="label" style={{ fontSize: 15, lineHeight: 19, fontFamily: t.font('body', 'medium'), color: t.palette.moss[600] }}>{' · you'}</Text> : null}
        </Text>
        {detail ? (
          <Text variant="bodySm" color="muted" numberOfLines={1} style={{ fontSize: 13, lineHeight: 18 }}>
            {detail}
          </Text>
        ) : null}
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text variant="numeral">{formatPoints(points)}</Text>
        {delta != null ? (
          <Text style={{ fontFamily: t.font('mono', 'medium'), fontSize: 11, lineHeight: 15, color: delta >= 0 ? t.palette.moss[600] : t.palette.clay[500] }}>
            {delta >= 0 ? '▲ ' : '▼ '}
            {Math.abs(delta)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
