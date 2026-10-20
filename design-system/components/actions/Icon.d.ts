export interface IconProps {
  /** Lucide icon name, kebab-case (e.g. "book-open", "scan-line"). See https://lucide.dev/icons */
  name: string;
  /** Pixel size. Default 20. */
  size?: number;
  /** Any CSS color. Default currentColor. */
  color?: string;
  /** Accessible label; omit for decorative icons. */
  label?: string;
  style?: React.CSSProperties;
}
export declare function Icon(props: IconProps): JSX.Element;
