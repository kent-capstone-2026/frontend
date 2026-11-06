/**
 * Screen — the page frame every screen sits in. Paper background with grain, safe-area
 * insets, a gutter that grows with the screen (20 / 32 / 40px), and a centred content column
 * capped at a sensible width so phones, tablets and desktop browsers all read well.
 *
 * `width`: narrow (440, forms and sign-in) · content (720, reading) · wide (1120, grids) · full.
 * `scroll` wraps the content in a ScrollView (default); `center` centres it vertically;
 * `keyboard` keeps inputs above the keyboard on iOS.
 *
 * Intentional addition: React Native has no page element; this is where responsive rules live.
 */
import type { ReactNode, Ref } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { useTheme } from '../../theme';
import { breakpoints, contentWidths, type ContentWidth } from '../../theme/breakpoints';
import { Grain } from '../display/Grain';

export interface ScreenProps {
  children?: ReactNode;
  width?: ContentWidth;
  scroll?: boolean;
  center?: boolean;
  keyboard?: boolean;
  grain?: boolean;
  /** Style of the outer page view */
  style?: StyleProp<ViewStyle>;
  /** Style of the content column */
  contentStyle?: StyleProp<ViewStyle>;
  /** The ScrollView (with `scroll`), for screens that scroll to a section */
  scrollRef?: Ref<ScrollView>;
}

export function Screen({ children, width = 'content', scroll = true, center, keyboard, grain = true, style, contentStyle, scrollRef }: ScreenProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { gutter } = useBreakpoint();
  const maxWidth = width === 'full' ? undefined : contentWidths[width];

  const frame: ViewStyle = {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: center ? 'center' : 'flex-start',
    paddingTop: insets.top + gutter,
    paddingBottom: insets.bottom + gutter,
    paddingLeft: insets.left + gutter,
    paddingRight: insets.right + gutter,
  };
  const column = <View style={[{ width: '100%', maxWidth }, contentStyle]}>{children}</View>;

  let body = scroll ? (
    <ScrollView ref={scrollRef} contentContainerStyle={frame} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {column}
    </ScrollView>
  ) : (
    <View style={[frame, { flex: 1 }]}>{column}</View>
  );
  if (keyboard) {
    body = (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
      </KeyboardAvoidingView>
    );
  }

  return (
    <View
      style={[
        { flex: 1, backgroundColor: t.colors.surface.page },
        // Below the minimum supported width the page scrolls sideways rather than squashing.
        Platform.OS === 'web' ? { minWidth: breakpoints.min } : null,
        style,
      ]}
    >
      {grain ? <Grain /> : null}
      {body}
    </View>
  );
}
