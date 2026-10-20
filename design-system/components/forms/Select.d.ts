export interface SelectOption { value: string; label: string }
export interface SelectProps {
  label?: string;
  hint?: string;
  error?: string;
  /** Strings or {value,label} objects */
  options: Array<string | SelectOption>;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  style?: React.CSSProperties;
}
export declare function Select(props: SelectProps): JSX.Element;
