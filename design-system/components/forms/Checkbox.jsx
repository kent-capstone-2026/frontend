import React from 'react';
export function Checkbox({ label, description, checked, defaultChecked, onChange, disabled, style }) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked !== undefined ? checked : inner;
  const toggle = () => { if (disabled) return; if (checked === undefined) setInner(!on); onChange && onChange(!on); };
  const tick = 'url(https://unpkg.com/lucide-static@0.469.0/icons/check.svg)';
  return (
    <label onClick={(e) => { e.preventDefault(); toggle(); }} style={{ display: 'flex', gap: 12, alignItems: description ? 'flex-start' : 'center', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? .5 : 1, ...style }}>
      <span role="checkbox" aria-checked={on} tabIndex={0} onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); toggle(); } }}
        style={{ width: 22, height: 22, flex: 'none', borderRadius: 6, display: 'grid', placeItems: 'center',
          background: on ? 'var(--moss-600)' : 'var(--surface-card)', border: '1.5px solid ' + (on ? 'var(--moss-600)' : 'var(--border-strong)'),
          transition: 'background var(--dur-fast) var(--ease-out)' }}>
        <span style={{ width: 14, height: 14, background: 'var(--paper-50)', WebkitMask: tick + ' center/contain no-repeat', mask: tick + ' center/contain no-repeat', transform: on ? 'scale(1)' : 'scale(0)', transition: 'transform var(--dur-base) var(--ease-spring)' }} />
      </span>
      {(label || description) && <span style={{ display: 'grid', gap: 2 }}>
        {label && <span style={{ font: 'var(--type-body)', color: 'var(--text-heading)' }}>{label}</span>}
        {description && <span style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>{description}</span>}
      </span>}
    </label>
  );
}
