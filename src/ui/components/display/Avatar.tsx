/**
 * Avatar — initials on a tinted disc (people) or leaf (bookstores, publishers, organisations).
 * The tone derives from the name unless given; `ring` draws an ochre ring (leader / you) or any colour.
 *
 * Design: components/display/Avatar.jsx
 */
import { Image } from 'expo-image';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { leafRadius, useTheme, type Tone } from '../../theme';
import { Text } from '../typography/Text';

export interface AvatarProps {
  /** Full name — initials and the automatic tone derive from it */
  name?: string;
  /** Image URL */
  src?: string;
  /** px. Default 40 */
  size?: number;
  tone?: Tone;
  /** true = ochre ring (leader/you), or any colour */
  ring?: boolean | string;
  /** circle = people (default) · leaf = organisations */
  shape?: 'circle' | 'leaf';
  style?: StyleProp<ViewStyle>;
}

const TONES: Tone[] = ['moss', 'clay', 'ochre', 'slate', 'berry'];

export function initialsOf(name: string): string {
  return name
    .split(' ')
    .filter((w) => /[A-Za-z]/.test(w[0] ?? ''))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

export function toneOf(name: string): Tone {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return TONES[sum % TONES.length]!;
}

export function Avatar({ name = '', src, size = 40, tone, ring, shape = 'circle', style }: AvatarProps) {
  const t = useTheme();
  const tn = tone ?? toneOf(name);
  const bg = tn === 'ochre' ? t.palette.ochre[200] : tn === 'slate' || tn === 'berry' ? t.palette[tn][300] : t.palette[tn][200];
  const corners: ViewStyle = shape === 'leaf' ? leafRadius(size) : { borderRadius: size / 2 };
  const ringColor = ring === true ? t.palette.ochre[300] : ring;

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={name || undefined}
      style={[
        {
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          backgroundColor: bg,
          boxShadow: ringColor ? `0 0 0 2px ${t.colors.surface.card}, 0 0 0 4px ${ringColor}` : undefined,
        },
        corners,
        style,
      ]}
    >
      {src ? (
        <Image source={{ uri: src }} contentFit="cover" style={{ width: '100%', height: '100%' }} />
      ) : (
        <Text style={{ fontFamily: t.font('body', 'semibold'), fontSize: Math.round(size * 0.38), lineHeight: Math.round(size * 0.38) + 2, color: t.palette.bark[900] }}>
          {initialsOf(name)}
        </Text>
      )}
    </View>
  );
}
