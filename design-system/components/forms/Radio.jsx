import React from 'react';
export function Radio({ options = [], value, defaultValue, onChange, name, direction = 'column', style }) {
  const [inner, setInner] = React.useState(defaultValue);
  const cur = value !== undefined ? value : inner;
  return (
    <div role="radiogroup" style={{ display: 'flex', flexDirection: direction, gap: direction === 'row' ? 20 : 12, ...style }}>
      {options.map((o) => {
        const opt = typeof o === 'string' ? { value: o, label: o } : o;
        const on = cur === opt.value;
        return (
          <label key={opt.value} onClick={() => { if (opt.disabled) return; if (value === undefined) setInner(opt.value); onChange && onChange(opt.value); }}
            style={{ display: 'flex', gap: 12, alignItems: 'center', cursor: opt.disabled ? 'not-allowed' : 'pointer', opacity: opt.disabled ? .5 : 1 }}>
            <span role="radio" aria-checked={on} tabIndex={0} style={{ width: 22, height: 22, flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center',
              background: 'var(--surface-card)', border: '1.5px solid ' + (on ? 'var(--moss-600)' : 'var(--border-strong)') }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--moss-600)', transform: on ? 'scale(1)' : 'scale(0)', transition: 'transform var(--dur-base) var(--ease-spring)' }} />
            </span>
            <span style={{ font: 'var(--type-body)', color: 'var(--text-heading)' }}>{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}
