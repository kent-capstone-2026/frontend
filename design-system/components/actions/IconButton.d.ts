export interface IconButtonProps {
  /** Lucide icon name */
  icon: string;
  /** Required accessible label (also used as tooltip title) */
  label: string;
  /** soft = sunken paper · primary = moss stamped · outline = ink stamped · ghost · glass = blurred, for use over photos/camera */
  variant?: 'soft' | 'primary' | 'outline' | 'ghost' | 'glass';
  /** sm 36 · md 44 · lg 52 */
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
}
export declare function IconButton(props: IconButtonProps): JSX.Element;
