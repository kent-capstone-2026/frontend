/**
 * Pill button with a hard "stamp" ledge that presses down on click.
 * @startingPoint section="Actions" subtitle="Stamped pill buttons in five variants" viewport="700x260"
 */
export interface ButtonProps {
  /** primary = moss (main action) · secondary = clay (compete/play) · highlight = ochre (rewards) · outline = ink border · ghost = no chrome */
  variant?: 'primary' | 'secondary' | 'highlight' | 'outline' | 'ghost';
  /** sm 36px · md 44px · lg 54px */
  size?: 'sm' | 'md' | 'lg';
  /** Lucide icon name before the label */
  icon?: string;
  /** Lucide icon name after the label */
  iconRight?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Button(props: ButtonProps): JSX.Element;
