export interface AvatarProps {
  /** Full name — initials and auto tone derive from it */
  name?: string;
  src?: string;
  /** px. Default 40 */
  size?: number;
  tone?: 'moss' | 'clay' | 'ochre' | 'slate' | 'berry';
  /** true = ochre ring (leader/you), or any CSS color */
  ring?: boolean | string;
  /** circle = people (default) · leaf = bookstores, publishers, organisations */
  shape?: 'circle' | 'leaf';
  style?: React.CSSProperties;
}
export declare function Avatar(props: AvatarProps): JSX.Element;
