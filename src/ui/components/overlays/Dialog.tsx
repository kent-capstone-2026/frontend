/**
 * Dialog — modal panel on the warm dimmed scrim for confirmations and short forms.
 * Title in Young Serif, description muted, `actions` right-aligned. `inline` renders the panel in place (previews).
 *
 * Design: components/overlays/Dialog.jsx
 */
import type { ReactNode } from 'react';
import { Modal, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Text } from '../typography/Text';

export interface DialogProps {
  open: boolean;
  title?: string;
  description?: string;
  children?: ReactNode;
  /** Buttons row, right-aligned */
  actions?: ReactNode;
  /** Called on scrim press and hardware back */
  onClose?: () => void;
  /** Render the panel in place without the modal scrim */
  inline?: boolean;
  style?: StyleProp<ViewStyle>;
}

const PANEL_MAX_WIDTH = 420;

export function Dialog({ open, title, description, children, actions, onClose, inline, style }: DialogProps) {
  const t = useTheme();
  if (!open) return null;

  const panel = (
    <View
      accessibilityViewIsModal={!inline}
      accessibilityLabel={title}
      style={[
        { width: '100%', maxWidth: PANEL_MAX_WIDTH, gap: 16, padding: 24, backgroundColor: t.colors.surface.card, borderRadius: t.radius.xl, boxShadow: t.shadows.lg },
        style,
      ]}
    >
      {title || description ? (
        <View style={{ gap: 6 }}>
          {title ? <Text variant="h2">{title}</Text> : null}
          {description ? <Text color="muted">{description}</Text> : null}
        </View>
      ) : null}
      {children}
      {actions ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 10 }}>{actions}</View> : null}
    </View>
  );

  if (inline) return panel;

  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close" onPress={onClose} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: t.colors.surface.overlay }}>
        {/* Swallows presses on the panel so they don't reach the scrim. Sized to the panel, not the
            scrim, so a press beside the panel still closes the dialog. */}
        <Pressable onPress={() => undefined} style={{ width: '100%', maxWidth: PANEL_MAX_WIDTH, cursor: 'auto' }}>
          {panel}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
