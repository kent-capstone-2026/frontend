/**
 * Stamped trivia answer button with reveal states.
 * @startingPoint section="Game" subtitle="Trivia answers, leaderboard rows" viewport="700x440"
 */
export interface AnswerOptionProps {
  /** A/B/C/D chip label */
  letter?: string;
  children?: React.ReactNode;
  /** idle → selected → correct / wrong; dimmed for non-chosen options after reveal */
  state?: 'idle' | 'selected' | 'correct' | 'wrong' | 'dimmed';
  onClick?: () => void;
  disabled?: boolean;
  style?: React.CSSProperties;
}
export declare function AnswerOption(props: AnswerOptionProps): JSX.Element;
