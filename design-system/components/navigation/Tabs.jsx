import React from 'react';
export function Tabs({ items = [], value, defaultValue, onChange, variant = 'segmented', fullWidth, style }) {
  const [inner, setInner] = React.useState(defaultValue ?? (items[0] && (items[0].value ?? items[0])));
  const cur = value !== undefined ? value : inner;
  const pick = (v) => { if (value === undefined) setInner(v); onChange && onChange(v); };
  const seg = variant === 'segmented';
  return (
    <div role="tablist" style={{ display: fullWidth ? 'flex' : 'inline-flex', gap: seg ? 2 : 24, padding: seg ? 4 : 0, borderRadius: seg ? 999 : 0,
      background: seg ? 'var(--surface-sunken)' : 'transparent', borderBottom: seg ? 'none' : '1.5px solid var(--border-default)', ...style }}>
      {items.map((it) => {
        const o = typeof it === 'string' ? { value: it, label: it } : it;
        const on = o.value === cur;
        return (
          <button key={o.value} role="tab" aria-selected={on} onClick={() => pick(o.value)}
            style={seg ? { flex: fullWidth ? '1 1 0' : 'none', minWidth: 0, height: 36, padding: fullWidth ? '0 6px' : '0 16px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', border: 0, borderRadius: 999, cursor: 'pointer',
              background: on ? 'var(--surface-card)' : 'transparent', color: on ? 'var(--text-heading)' : 'var(--text-muted)', boxShadow: on ? 'var(--shadow-sm)' : 'none',
              font: 'var(--fw-semibold) 14px/1 var(--font-body)', transition: 'background var(--dur-fast) var(--ease-out)' }
              : { flex: fullWidth ? 1 : 'none', height: 42, padding: 0, border: 0, background: 'transparent', cursor: 'pointer', marginBottom: -1.5,
              borderBottom: '2.5px solid ' + (on ? 'var(--clay-500)' : 'transparent'), color: on ? 'var(--text-heading)' : 'var(--text-muted)',
              font: 'var(--fw-semibold) 15px/1 var(--font-body)' }}>
            {o.label}{o.count != null && <span style={{ marginLeft: 6, fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-subtle)' }}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
