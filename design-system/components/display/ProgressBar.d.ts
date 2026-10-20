export interface ProgressBarProps {
  value: number;
  /** Default 100 */
  max?: number;
  tone?: 'moss' | 'clay' | 'ochre' | 'ink';
  /** sm 6 · md 10 · lg 14 px track */
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  showValue?: boolean;
  style?: React.CSSProperties;
}
export declare function ProgressBar(props: ProgressBarProps): JSX.Element;
