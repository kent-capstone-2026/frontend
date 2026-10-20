/**
 * BookCover — 2:3 cover with a flat spine, spine shading and a typographic fallback.
 * Pass `isbn` to load the real cover from Open Library (`coverUrl`); the fallback in `tone` shows while it
 * loads or when no cover exists. Always pass title/author/tone too — they make the fallback and the label.
 * Under 80px wide the fallback hides its text (colour block only).
 * Sizes xs 44 · sm 64 · md 96 · lg 140 · xl 180 (width), or an explicit `width`.
 *
 * Design: components/display/BookCover.jsx
 */
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme, type Tone } from '../../theme';
import { Text } from '../typography/Text';
import { Grain } from './Grain';

export type CoverTone = Tone | 'bark' | 'paper';
export type CoverSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface BookCoverProps {
  title?: string;
  author?: string;
  /** Colour of the typographic fallback cover */
  tone?: CoverTone;
  size?: CoverSize;
  /** Explicit width in px, overrides size */
  width?: number;
  /** Real cover image URL */
  src?: string;
  /** ISBN-13 — fetches the real cover from Open Library Covers */
  isbn?: string;
  style?: StyleProp<ViewStyle>;
}

const WIDTHS: Record<CoverSize, number> = { xs: 44, sm: 64, md: 96, lg: 140, xl: 180 };

export function coverUrl(isbn: string): string {
  return `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`;
}

export function BookCover({ title, author, tone = 'moss', size = 'md', width, src, isbn, style }: BookCoverProps) {
  const t = useTheme();
  const w = width ?? WIDTHS[size];
  const h = Math.round(w * 1.5);
  const tones: Record<CoverTone, [bg: string, fg: string]> = {
    moss: [t.palette.moss[600], t.palette.moss[100]],
    clay: [t.palette.clay[500], t.palette.clay[50]],
    ochre: [t.palette.ochre[300], t.palette.bark[900]],
    slate: [t.palette.slate[500], t.palette.slate[100]],
    berry: [t.palette.berry[500], t.palette.berry[100]],
    bark: [t.palette.bark[800], t.palette.ochre[200]],
    paper: [t.palette.paper[200], t.palette.bark[800]],
  };
  const [bg, fg] = tones[tone];
  const url = src ?? (isbn ? coverUrl(isbn) : undefined);
  const [status, setStatus] = useState<'none' | 'loading' | 'loaded' | 'error'>(url ? 'loading' : 'none');
  useEffect(() => setStatus(url ? 'loading' : 'none'), [url]);
  const small = w < 80;
  const label = title ? `${title}${author ? ` by ${author}` : ''}` : 'Book cover';

  return (
    <View accessibilityRole="image" accessibilityLabel={label} style={[{ width: w, height: h, backgroundColor: bg, boxShadow: t.shadows.cover }, t.cornerRadius.cover, style]}>
      <View style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' }, t.cornerRadius.cover]}>
        <Grain />
        {!small && status !== 'loaded' ? (
          <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, paddingTop: Math.round(w * 0.1), paddingRight: Math.round(w * 0.1), paddingBottom: Math.round(w * 0.1), paddingLeft: Math.round(w * 0.14), justifyContent: 'space-between' }}>
            <Text numberOfLines={4} style={{ fontFamily: t.font('display'), fontSize: Math.max(11, Math.round(w * 0.13)), lineHeight: Math.round(Math.max(11, Math.round(w * 0.13)) * 1.08), color: fg }}>
              {title}
            </Text>
            <View>
              <View style={{ height: 1.5, backgroundColor: fg, opacity: 0.5, marginBottom: Math.round(w * 0.05) }} />
              <Text numberOfLines={1} style={{ fontFamily: t.font('mono'), fontSize: Math.max(8, Math.round(w * 0.065)), lineHeight: Math.max(8, Math.round(w * 0.065)) + 2, letterSpacing: 0.06 * Math.max(8, Math.round(w * 0.065)), textTransform: 'uppercase', opacity: 0.85, color: fg }}>
                {author}
              </Text>
            </View>
          </View>
        ) : null}
        {url && status !== 'error' ? (
          <Image
            source={{ uri: url }}
            contentFit="cover"
            transition={t.duration.base}
           
            onLoad={(e) => setStatus(e.source.width > 1 ? 'loaded' : 'error')}
            onError={() => setStatus('error')}
            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
          />
        ) : null}
        {/* Spine shading: a dark edge then a light highlight, like a real jacket wrapping the board */}
        <View style={{ pointerEvents: "none",  position: 'absolute', top: 0, bottom: 0, left: 0, width: '3%', backgroundColor: 'rgba(0,0,0,0.16)' }} />
        <View style={{ pointerEvents: "none",  position: 'absolute', top: 0, bottom: 0, left: '3%', width: '2%', backgroundColor: 'rgba(255,255,255,0.14)' }} />
      </View>
    </View>
  );
}
