import React from 'react';
export function Switch({ label, checked, defaultChecked, onChange, disabled, style }) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked !== undefined ? checked : inner;
  const toggle = () => { if (disabled) return; if (checked === undefined) setInner(!on); onChange && onChange(!on); };
  return (
    <label onClick={(e) => { e.preventDefault(); toggle(); }} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? .5 : 1, ...style }}>
      {label && <span style={{ font: 'var(--type-body)', color: 'var(--text-heading)' }}>{label}</span>}
      <span role="switch" aria-checked={on} tabIndex={0} style={{ width: 48, height: 28, flex: 'none', borderRadius: 999, padding: 3, boxSizing: 'border-box',
        background: on ? 'var(--moss-600)' : 'var(--paper-300)', transition: 'background var(--dur-base) var(--ease-out)' }}>
        <span style={{ display: 'block', width: 22, height: 22, borderRadius: '50%', background: 'var(--paper-50)', boxShadow: 'var(--shadow-sm)',
          transform: on ? 'translateX(20px)' : 'none', transition: 'transform var(--dur-base) var(--ease-spring)' }} />
      </span>
    </label>
  );
}
