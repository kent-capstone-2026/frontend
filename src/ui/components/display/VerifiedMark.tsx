/**
 * VerifiedMark — leaf-shaped check placed right after a name. moss = verified author/person (default) ·
 * ochre = verified bookstore/organisation · ink = staff. Never on ordinary users. Size ≈ text cap height (14–18).
 *
 * Design: components/display/VerifiedMark.jsx
 */
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { leafRadius, useTheme } from '../../theme';
import { Icon } from '../actions/Icon';

export interface VerifiedMarkProps {
  /** px. Default 16 */
  size?: number;
  tone?: 'moss' | 'ochre' | 'ink';
  /** Accessible label. Default "Verified" */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export function VerifiedMark({ size = 16, tone = 'moss', label = 'Verified', style }: VerifiedMarkProps) {
  const t = useTheme();
  const bg = { moss: t.palette.moss[600], ochre: t.palette.ochre[400], ink: t.palette.bark[900] }[tone];
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={label}
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center', backgroundColor: bg }, leafRadius(size, 0.38, 0.14), style]}
    >
      <Icon name="check" size={Math.round(size * 0.68)} strokeWidth={3} color={t.palette.paper[50]} />
    </View>
  );
}
