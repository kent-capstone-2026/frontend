export interface TagProps {
  children?: React.ReactNode;
  /** Filled ink when selected */
  selected?: boolean;
  onClick?: () => void;
  /** Shows a trailing x */
  onRemove?: () => void;
  /** Leading Lucide icon */
  icon?: string;
  style?: React.CSSProperties;
}
export declare function Tag(props: TagProps): JSX.Element;
