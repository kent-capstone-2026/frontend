/**
 * Text — the type roles from the design system (`--type-display` … `--type-numeral`) as one component.
 * Headlines use Young Serif and are never bold; labels/buttons are Bricolage 600; eyebrows and numerals are Plex Mono.
 * Heading variants announce themselves as headings to assistive tech.
 *
 * Intentional addition: React Native has no inherited CSS `font`, so every piece of copy goes through this.
 */
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { useTheme, type TypeRole } from '../../theme';

type TextColorKey = 'heading' | 'body' | 'muted' | 'subtle' | 'inverse' | 'onBrand' | 'link';

export interface TextProps extends RNTextProps {
  /** Type role. Default "body". */
  variant?: TypeRole;
  /** Semantic text colour key, or any colour string. Defaults per variant (headings = heading ink, eyebrow = muted). */
  color?: TextColorKey | (string & {});
  align?: TextStyle['textAlign'];
  /** Font weight override for body/mono variants (display has one weight). */
  weight?: 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'black';
}

const defaultColor: Record<TypeRole, TextColorKey> = {
  display: 'heading', h1: 'heading', h2: 'heading', h3: 'heading',
  body: 'body', bodySm: 'body', label: 'heading', eyebrow: 'muted', numeral: 'heading',
};

const family: Record<TypeRole, 'display' | 'body' | 'mono'> = {
  display: 'display', h1: 'display', h2: 'display', h3: 'body',
  body: 'body', bodySm: 'body', label: 'body', eyebrow: 'mono', numeral: 'mono',
};

const headingLevel: Partial<Record<TypeRole, number>> = { display: 1, h1: 1, h2: 2, h3: 3 };

export function Text({ variant = 'body', color, align, weight, style, role, ...rest }: TextProps) {
  const t = useTheme();
  const key = color ?? defaultColor[variant];
  const resolved = (t.colors.text as Record<string, string>)[key] ?? key;
  const level = headingLevel[variant];
  return (
    <RNText
      role={role ?? (level ? 'heading' : undefined)}
      aria-level={level}
      {...rest}
      style={[
        t.type[variant],
        { color: resolved },
        weight ? { fontFamily: t.font(family[variant], weight) } : null,
        align ? { textAlign: align } : null,
        style,
      ]}
    />
  );
}
