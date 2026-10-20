import React from 'react';
export function ProgressBar({ value = 0, max = 100, tone = 'moss', size = 'md', label, showValue, style }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const h = size === 'sm' ? 6 : size === 'lg' ? 14 : 10;
  const fill = { moss: 'var(--moss-500)', clay: 'var(--clay-400)', ochre: 'var(--ochre-300)', ink: 'var(--bark-900)' }[tone] || 'var(--moss-500)';
  return (
    <div style={{ display: 'grid', gap: 6, ...style }}>
      {(label || showValue) && <div style={{ display: 'flex', justifyContent: 'space-between', font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>
        <span>{label}</span>{showValue && <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-heading)' }}>{Math.round(pct)}%</span>}
      </div>}
      <div role="progressbar" aria-valuenow={value} aria-valuemax={max} style={{ height: h, borderRadius: 999, background: 'var(--paper-200)', overflow: 'hidden', boxShadow: 'var(--shadow-inset)' }}>
        <div style={{ width: pct + '%', height: '100%', borderRadius: 999, background: fill, transition: 'width var(--dur-slow) var(--ease-out)' }} />
      </div>
    </div>
  );
}
