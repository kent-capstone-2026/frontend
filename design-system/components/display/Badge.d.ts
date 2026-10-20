export interface BadgeProps {
  tone?: 'moss' | 'clay' | 'ochre' | 'slate' | 'danger' | 'neutral';
  variant?: 'soft' | 'solid';
  /** Leading Lucide icon (12px) */
  icon?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Badge(props: BadgeProps): JSX.Element;
