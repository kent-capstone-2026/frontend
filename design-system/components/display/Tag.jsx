import React from 'react';
export function Tag({ children, selected, onClick, onRemove, icon, style }) {
  const [hover, setHover] = React.useState(false);
  const url = (n) => 'url(https://unpkg.com/lucide-static@0.469.0/icons/' + n + '.svg)';
  const mask = (n, s) => ({ width: s, height: s, background: 'currentColor', WebkitMask: url(n) + ' center/contain no-repeat', mask: url(n) + ' center/contain no-repeat' });
  return (
    <span onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 34, padding: '0 14px', borderRadius: 'var(--radius-pill)',
        border: '1.5px solid ' + (selected ? 'var(--bark-900)' : 'var(--border-default)'),
        background: selected ? 'var(--bark-900)' : hover && onClick ? 'var(--paper-50)' : 'var(--surface-card)',
        color: selected ? 'var(--paper-50)' : 'var(--text-body)', font: 'var(--fw-medium) 14px/1 var(--font-body)',
        cursor: onClick ? 'pointer' : 'default', userSelect: 'none', whiteSpace: 'nowrap', transition: 'background var(--dur-fast) var(--ease-out)', ...style }}>
      {icon && <span aria-hidden="true" style={mask(icon, 15)} />}
      {children}
      {onRemove && <span role="button" aria-label="Remove" onClick={(e) => { e.stopPropagation(); onRemove(); }} style={{ ...mask('x', 14), cursor: 'pointer', opacity: .7 }} />}
    </span>
  );
}
