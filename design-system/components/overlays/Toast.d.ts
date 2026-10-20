export interface ToastProps {
  /** neutral = ink · success = moss · danger · reward = ochre (points, streaks) */
  tone?: 'neutral' | 'success' | 'danger' | 'reward';
  icon?: string;
  title?: string;
  message?: string;
  /** Action label, e.g. "Undo" */
  action?: string;
  onAction?: () => void;
  style?: React.CSSProperties;
}
export declare function Toast(props: ToastProps): JSX.Element;
