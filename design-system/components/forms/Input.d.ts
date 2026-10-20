/**
 * Text field with label, hint and error.
 * @startingPoint section="Forms" subtitle="Inputs, selects, checks, radios, switches" viewport="700x420"
 */
export interface InputProps {
  label?: string;
  hint?: string;
  /** Error message; turns border + hint to --danger */
  error?: string;
  /** Leading Lucide icon name */
  icon?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  /** sm 38 · md 46 · lg 54 */
  size?: 'sm' | 'md' | 'lg';
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  style?: React.CSSProperties;
  inputStyle?: React.CSSProperties;
}
export declare function Input(props: InputProps): JSX.Element;
