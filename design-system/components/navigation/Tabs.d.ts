export interface TabItem { value: string; label: string; count?: number }
export interface TabsProps {
  items: Array<string | TabItem>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** segmented = sunken pill track · underline = clay underline */
  variant?: 'segmented' | 'underline';
  fullWidth?: boolean;
  style?: React.CSSProperties;
}
export declare function Tabs(props: TabsProps): JSX.Element;
