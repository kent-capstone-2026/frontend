import React from 'react';
const labelStyle = { font: 'var(--type-label)', color: 'var(--text-heading)' };
const hintStyle = (err) => ({ font: 'var(--type-body-sm)', fontSize: 13, color: err ? 'var(--danger)' : 'var(--text-muted)' });
export function Select({ label, hint, error, options = [], value, defaultValue, onChange, disabled, placeholder, style, ...rest }) {
  const [focus, setFocus] = React.useState(false);
  const chev = 'url(https://unpkg.com/lucide-static@0.469.0/icons/chevron-down.svg)';
  return (
    <label style={{ display: 'grid', gap: 6, ...style }}>
      {label && <span style={labelStyle}>{label}</span>}
      <span style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <select value={value} defaultValue={defaultValue} onChange={onChange} disabled={disabled} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={{ appearance: 'none', WebkitAppearance: 'none', width: '100%', height: 46, padding: '0 42px 0 16px', font: 'var(--type-body)', color: 'var(--text-heading)',
            background: disabled ? 'var(--surface-sunken)' : 'var(--surface-card)', border: '1.5px solid ' + (error ? 'var(--danger)' : focus ? 'var(--bark-900)' : 'var(--border-default)'),
            borderRadius: 'var(--radius-md)', outline: 'none', boxShadow: focus ? 'var(--focus-shadow)' : 'none', cursor: 'pointer' }} {...rest}>
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => { const opt = typeof o === 'string' ? { value: o, label: o } : o; return <option key={opt.value} value={opt.value}>{opt.label}</option>; })}
        </select>
        <span aria-hidden="true" style={{ position: 'absolute', right: 14, width: 18, height: 18, pointerEvents: 'none', background: 'var(--bark-700)', WebkitMask: chev + ' center/contain no-repeat', mask: chev + ' center/contain no-repeat' }} />
      </span>
      {(error || hint) && <span style={hintStyle(!!error)}>{error || hint}</span>}
    </label>
  );
}
