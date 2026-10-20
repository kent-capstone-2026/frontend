import React from 'react';
import { Icon } from './Icon.jsx';
const SIZES = { sm: [36, 18], md: [44, 20], lg: [52, 24] };
const VARIANTS = {
  soft:    { bg: 'var(--surface-sunken)', hover: 'var(--paper-300)', fg: 'var(--bark-800)', border: 'transparent', stamp: 'none' },
  primary: { bg: 'var(--moss-600)', hover: 'var(--moss-500)', fg: 'var(--text-on-brand)', border: 'transparent', stamp: 'var(--stamp-moss)' },
  outline: { bg: 'var(--surface-card)', hover: 'var(--paper-50)', fg: 'var(--bark-900)', border: 'var(--bark-900)', stamp: 'var(--stamp-ink)' },
  ghost:   { bg: 'transparent', hover: 'var(--surface-sunken)', fg: 'var(--bark-800)', border: 'transparent', stamp: 'none' },
  glass:   { bg: 'rgba(252,250,245,.72)', hover: 'rgba(252,250,245,.9)', fg: 'var(--bark-900)', border: 'transparent', stamp: 'none' },
};
export function IconButton({ icon, label, variant = 'soft', size = 'md', disabled, onClick, style, ...rest }) {
  const [hover, setHover] = React.useState(false);
  const [press, setPress] = React.useState(false);
  const [d, is] = SIZES[size] || SIZES.md;
  const v = VARIANTS[variant] || VARIANTS.soft;
  const stamped = v.stamp !== 'none' && !disabled;
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => { setHover(false); setPress(false); }}
      onMouseDown={() => setPress(true)} onMouseUp={() => setPress(false)}
      style={{
        width: d, height: d, flex: 'none', display: 'inline-grid', placeItems: 'center', padding: 0,
        borderRadius: 'var(--radius-pill)', border: '1.5px solid ' + v.border,
        background: disabled ? 'var(--paper-200)' : hover ? v.hover : v.bg, color: disabled ? 'var(--text-subtle)' : v.fg,
        boxShadow: stamped && !press ? v.stamp : 'none', transform: press ? (stamped ? 'translateY(3px)' : 'scale(.94)') : 'none',
        backdropFilter: variant === 'glass' ? 'var(--blur-glass)' : undefined, WebkitBackdropFilter: variant === 'glass' ? 'var(--blur-glass)' : undefined,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background var(--dur-fast) var(--ease-out), transform var(--dur-instant) var(--ease-out)', ...style,
      }} {...rest}>
      <Icon name={icon} size={is} />
    </button>
  );
}
