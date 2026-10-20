import React from 'react';
import { Icon } from './Icon.jsx';
const SIZES = {
  sm: { h: 36, px: 14, fs: 14, icon: 16, gap: 6 },
  md: { h: 44, px: 20, fs: 15, icon: 18, gap: 8 },
  lg: { h: 54, px: 26, fs: 17, icon: 20, gap: 10 },
};
const VARIANTS = {
  primary:   { bg: 'var(--moss-600)', hover: 'var(--moss-500)', fg: 'var(--text-on-brand)', stamp: 'var(--stamp-moss)', border: 'transparent' },
  secondary: { bg: 'var(--clay-500)', hover: 'var(--clay-400)', fg: 'var(--text-on-brand)', stamp: 'var(--stamp-clay)', border: 'transparent' },
  highlight: { bg: 'var(--ochre-300)', hover: 'var(--ochre-200)', fg: 'var(--bark-900)', stamp: 'var(--stamp-ochre)', border: 'transparent' },
  outline:   { bg: 'var(--surface-card)', hover: 'var(--paper-50)', fg: 'var(--bark-900)', stamp: 'var(--stamp-ink)', border: 'var(--bark-900)' },
  ghost:     { bg: 'transparent', hover: 'var(--surface-sunken)', fg: 'var(--text-body)', stamp: 'none', border: 'transparent' },
};
export function Button({ variant = 'primary', size = 'md', icon, iconRight, fullWidth, disabled, children, style, onClick, type = 'button', ...rest }) {
  const [hover, setHover] = React.useState(false);
  const [press, setPress] = React.useState(false);
  const s = SIZES[size] || SIZES.md;
  const v = VARIANTS[variant] || VARIANTS.primary;
  const stamped = v.stamp !== 'none' && !disabled;
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => { setHover(false); setPress(false); }}
      onMouseDown={() => setPress(true)} onMouseUp={() => setPress(false)}
      style={{
        display: fullWidth ? 'flex' : 'inline-flex', width: fullWidth ? '100%' : undefined,
        alignItems: 'center', justifyContent: 'center', gap: s.gap, height: s.h, padding: '0 ' + s.px + 'px',
        font: 'var(--fw-semibold) ' + s.fs + 'px/1 var(--font-body)', letterSpacing: '-0.005em',
        color: disabled ? 'var(--text-subtle)' : v.fg,
        background: disabled ? 'var(--paper-200)' : hover ? v.hover : v.bg,
        border: '1.5px solid ' + (disabled ? 'transparent' : v.border), borderRadius: 'var(--radius-pill)',
        boxShadow: stamped && !press ? v.stamp : 'none',
        transform: stamped && press ? 'translateY(3px)' : 'none',
        marginBottom: stamped ? 3 : 0,
        cursor: disabled ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap',
        transition: 'background var(--dur-fast) var(--ease-out), transform var(--dur-instant) var(--ease-out), box-shadow var(--dur-instant) var(--ease-out)',
        ...style,
      }} {...rest}>
      {icon && <Icon name={icon} size={s.icon} />}
      {children}
      {iconRight && <Icon name={iconRight} size={s.icon} />}
    </button>
  );
}
