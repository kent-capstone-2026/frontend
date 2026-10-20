import React from 'react';
const labelStyle = { font: 'var(--type-label)', color: 'var(--text-heading)' };
const hintStyle = (err) => ({ font: 'var(--type-body-sm)', fontSize: 13, color: err ? 'var(--danger)' : 'var(--text-muted)' });
export function Input({ label, hint, error, icon, value, defaultValue, placeholder, onChange, type = 'text', disabled, size = 'md', style, inputStyle, ...rest }) {
  const [focus, setFocus] = React.useState(false);
  const h = size === 'lg' ? 54 : size === 'sm' ? 38 : 46;
  const border = error ? 'var(--danger)' : focus ? 'var(--bark-900)' : 'var(--border-default)';
  const url = icon ? 'url(https://unpkg.com/lucide-static@0.469.0/icons/' + icon + '.svg)' : null;
  return (
    <label style={{ display: 'grid', gap: 6, ...style }}>
      {label && <span style={labelStyle}>{label}</span>}
      <span style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {icon && <span aria-hidden="true" style={{ position: 'absolute', left: 14, width: 18, height: 18, background: 'var(--text-subtle)', WebkitMask: url + ' center/contain no-repeat', mask: url + ' center/contain no-repeat' }} />}
        <input type={type} value={value} defaultValue={defaultValue} placeholder={placeholder} onChange={onChange} disabled={disabled}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={{ width: '100%', height: h, padding: '0 16px 0 ' + (icon ? 42 : 16) + 'px', font: 'var(--type-body)', color: 'var(--text-heading)',
            background: disabled ? 'var(--surface-sunken)' : 'var(--surface-card)', border: '1.5px solid ' + border, borderRadius: 'var(--radius-md)',
            outline: 'none', boxShadow: focus ? 'var(--focus-shadow)' : 'var(--shadow-inset)', transition: 'border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out)',
            boxSizing: 'border-box', ...inputStyle }} {...rest} />
      </span>
      {(error || hint) && <span style={hintStyle(!!error)}>{error || hint}</span>}
    </label>
  );
}
