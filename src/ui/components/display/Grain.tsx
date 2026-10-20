/**
 * Grain — the paper-grain texture (`--texture-grain`) as an overlay. Place it as the first child of a
 * positioned surface (page background, brand/clay/ochre cards, cover fallbacks); it fills the parent,
 * tiles the noise and ignores touches. Pass the parent's corner radii so the tile clips to the shape.
 */
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

export interface GrainProps {
  /** Overlay strength. Default 1 (the texture is already subtle). */
  opacity?: number;
  /** Corner radii of the surface being textured, so the overlay clips to it. */
  radius?: number | ViewStyle;
  style?: StyleProp<ViewStyle>;
}

export function Grain({ opacity = 1, radius, style }: GrainProps) {
  const t = useTheme();
  const corners: ViewStyle = typeof radius === 'number' ? { borderRadius: radius } : (radius ?? {});
  return (
    <View style={[{ pointerEvents: "none" }, { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' }, corners, style]}>
      <Image source={t.grainTexture} resizeMode="repeat" aria-hidden style={{ width: "100%", height: "100%", opacity }} />
    </View>
  );
}
