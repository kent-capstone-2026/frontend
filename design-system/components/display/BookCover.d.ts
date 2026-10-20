export interface BookCoverProps {
  title?: string;
  author?: string;
  /** Color of the typographic fallback cover (shown while loading or when no image exists) */
  tone?: 'moss' | 'clay' | 'ochre' | 'slate' | 'berry' | 'bark' | 'paper';
  /** xs 44 · sm 64 · md 96 · lg 140 · xl 180 (width; 2:3 ratio) */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Explicit width in px, overrides size */
  width?: number;
  /** Real cover image URL */
  src?: string;
  /** ISBN-13 — fetches the real cover from Open Library Covers. Falls back to the typographic cover if none exists. */
  isbn?: string;
  style?: React.CSSProperties;
}
export declare function BookCover(props: BookCoverProps): JSX.Element;
export declare function coverUrl(isbn: string): string;
