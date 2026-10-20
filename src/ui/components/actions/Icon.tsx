/**
 * Icon — single wrapper so every glyph comes from one set (Lucide) at a consistent size and colour.
 * Outline only, never filled. Icons are ink or inherit the surrounding text colour; colour them
 * (clay flame, ochre sparkles) only for reward/status meaning.
 *
 * Design: components/actions/Icon.jsx — `name` is the Lucide kebab-case name ("book-open", "scan-line").
 */
import type { LucideIcon } from 'lucide-react-native';
import * as LucideIcons from 'lucide-react-native/icons';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

type PascalName = Extract<keyof typeof LucideIcons, string>;
/** Lucide name in kebab-case ("book-open") or PascalCase ("BookOpen"). */
export type IconName = PascalName | (string & {});

export interface IconProps {
  name: IconName;
  /** Pixel size. Default 20 (16–18 in small buttons, 24 in the tab bar, 12 in badges). */
  size?: number;
  /** Any colour. Default: body ink. */
  color?: string;
  /** Lucide stroke width on the 24px grid. Default 2. */
  strokeWidth?: number;
  /** Accessible label; omit for decorative icons. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

function toPascal(name: string): string {
  if (!name.includes('-') && /^[A-Z]/.test(name)) return name;
  return name
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

/** Resolve a kebab-case or PascalCase name to the Lucide component (undefined if unknown). */
export function resolveIcon(name: IconName): LucideIcon | undefined {
  return (LucideIcons as Record<string, LucideIcon | undefined>)[toPascal(String(name))];
}

export function Icon({ name, size = 20, color, strokeWidth = 2, label, style }: IconProps) {
  const t = useTheme();
  const Glyph = resolveIcon(name);
  if (!Glyph) {
    if (__DEV__) console.warn(`[ui/Icon] Unknown Lucide icon "${String(name)}"`);
    return <View style={[{ width: size, height: size }, style]} />;
  }
  return (
    <Glyph
      size={size}
      color={color ?? t.colors.text.body}
      strokeWidth={strokeWidth}
      style={style}
      accessibilityLabel={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
