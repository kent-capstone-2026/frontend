import React from 'react';
const TONES = {
  moss: ['var(--moss-50)', 'var(--moss-700)', 'var(--moss-600)'], clay: ['var(--clay-50)', 'var(--clay-600)', 'var(--clay-500)'],
  ochre: ['var(--ochre-50)', 'var(--ochre-600)', 'var(--ochre-300)'], slate: ['var(--info-bg)', 'var(--slate-700)', 'var(--slate-500)'],
  danger: ['var(--danger-bg)', 'var(--danger)', 'var(--danger)'], neutral: ['var(--paper-200)', 'var(--bark-700)', 'var(--bark-800)'],
};
export function Badge({ tone = 'moss', variant = 'soft', icon, children, style }) {
  const [soft, softFg, solid] = TONES[tone] || TONES.moss;
  const isSolid = variant === 'solid';
  const fg = isSolid ? (tone === 'ochre' ? 'var(--bark-900)' : 'var(--paper-50)') : softFg;
  const url = icon ? 'url(https://unpkg.com/lucide-static@0.469.0/icons/' + icon + '.svg)' : null;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 22, padding: '0 8px', borderRadius: 'var(--radius-leaf-sm)',
      background: isSolid ? solid : soft, color: fg, font: 'var(--fw-medium) 11px/1 var(--font-mono)', letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap', ...style }}>
      {icon && <span aria-hidden="true" style={{ width: 12, height: 12, background: 'currentColor', WebkitMask: url + ' center/contain no-repeat', mask: url + ' center/contain no-repeat' }} />}
      {children}
    </span>
  );
}
