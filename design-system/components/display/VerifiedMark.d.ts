export interface VerifiedMarkProps {
  /** px. Default 16 — match the cap height of the adjacent name */
  size?: number;
  /** moss = verified person/author (default) · ochre = verified bookstore/organisation · ink = staff */
  tone?: 'moss' | 'ochre' | 'ink';
  /** Accessible label + tooltip. Default "Verified" */
  label?: string;
  style?: React.CSSProperties;
}
export declare function VerifiedMark(props: VerifiedMarkProps): JSX.Element;
