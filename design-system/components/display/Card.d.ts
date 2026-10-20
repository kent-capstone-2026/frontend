/**
 * Container surface. Soft rounded or signature leaf corners.
 * @startingPoint section="Display" subtitle="Cards, covers, badges, tags, avatars, progress" viewport="700x520"
 */
export interface CardProps {
  /** default = warm white + soft shadow · sunken = paper-200 · outline = ink border + stamp · brand/clay/ochre = grained color fill */
  variant?: 'default' | 'sunken' | 'outline' | 'brand' | 'clay' | 'ochre';
  /** soft = 18px radius · leaf = 22/6 alternating corners (hero/feature cards only) */
  shape?: 'soft' | 'leaf';
  /** Padding in px. Default 20. */
  padding?: number | string;
  /** Lifts 2px on hover and shows pointer */
  interactive?: boolean;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Card(props: CardProps): JSX.Element;
