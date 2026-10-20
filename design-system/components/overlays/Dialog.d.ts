export interface DialogProps {
  open: boolean;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  /** Buttons row, right-aligned */
  actions?: React.ReactNode;
  /** Called on scrim click */
  onClose?: () => void;
  /** Render the panel in place without the fixed scrim (for previews) */
  inline?: boolean;
  style?: React.CSSProperties;
}
export declare function Dialog(props: DialogProps): JSX.Element | null;
