import React from 'react';
export function VerifiedMark({ size = 16, tone = 'moss', label = 'Verified', style }) {
  const bg = { moss: 'var(--moss-600)', ochre: 'var(--ochre-400)', ink: 'var(--bark-900)' }[tone] || 'var(--moss-600)';
  const url = 'url(https://unpkg.com/lucide-static@0.469.0/icons/check.svg)';
  return (
    <span role="img" aria-label={label} title={label}
      style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: size, height: size, borderRadius: size * .38 + 'px ' + size * .14 + 'px ' + size * .38 + 'px ' + size * .14 + 'px', background: bg, verticalAlign: 'middle', ...style }}>
      <span style={{ width: size * .68, height: size * .68, background: 'var(--paper-50)', WebkitMask: url + ' center/contain no-repeat', mask: url + ' center/contain no-repeat' }} />
    </span>
  );
}
