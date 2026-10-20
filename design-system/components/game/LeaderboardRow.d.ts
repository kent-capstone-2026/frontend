export interface LeaderboardRowProps {
  rank: number;
  name: string;
  points: number;
  /** Secondary line, e.g. "14 books · 6 day streak" */
  detail?: string;
  /** Points change since yesterday */
  delta?: number;
  /** Highlights the row in moss tint */
  isYou?: boolean;
  style?: React.CSSProperties;
}
export declare function LeaderboardRow(props: LeaderboardRowProps): JSX.Element;
