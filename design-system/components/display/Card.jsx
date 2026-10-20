import React from 'react';
const VARIANTS = {
  default: { bg: 'var(--surface-card)', fg: 'var(--text-body)', shadow: 'var(--shadow-sm)', border: 'transparent' },
  sunken:  { bg: 'var(--surface-sunken)', fg: 'var(--text-body)', shadow: 'none', border: 'transparent' },
  outline: { bg: 'var(--surface-card)', fg: 'var(--text-body)', shadow: 'var(--stamp-ink)', border: 'var(--bark-900)' },
  brand:   { bg: 'var(--texture-grain), var(--moss-600)', fg: 'var(--text-on-brand)', shadow: 'var(--shadow-md)', border: 'transparent' },
  clay:    { bg: 'var(--texture-grain), var(--clay-500)', fg: 'var(--text-on-brand)', shadow: 'var(--shadow-md)', border: 'transparent' },
  ochre:   { bg: 'var(--texture-grain), var(--ochre-200)', fg: 'var(--bark-900)', shadow: 'var(--shadow-sm)', border: 'transparent' },
};
export function Card({ variant = 'default', shape = 'soft', padding = 20, interactive, onClick, children, style, ...rest }) {
  const [hover, setHover] = React.useState(false);
  const v = VARIANTS[variant] || VARIANTS.default;
  const lift = interactive && hover;
  return (
    <div onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ background: v.bg, color: v.fg, border: '1.5px solid ' + v.border, borderRadius: shape === 'leaf' ? 'var(--radius-leaf)' : 'var(--radius-lg)',
        padding, boxShadow: lift && variant !== 'outline' ? 'var(--shadow-md)' : v.shadow, transform: lift ? 'translateY(-2px)' : 'none',
        cursor: interactive ? 'pointer' : undefined, transition: 'transform var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out)',
        boxSizing: 'border-box', ...style }} {...rest}>
      {children}
    </div>
  );
}
