import React from 'react';
const TONES = { neutral: ['var(--bark-900)', 'var(--paper-50)', 'var(--ochre-300)'], success: ['var(--moss-700)', 'var(--paper-50)', 'var(--moss-200)'], danger: ['var(--danger)', 'var(--paper-50)', 'var(--clay-100)'], reward: ['var(--ochre-300)', 'var(--bark-900)', 'var(--bark-900)'] };
export function Toast({ tone = 'neutral', icon, title, message, action, onAction, style }) {
  const [bg, fg, ic] = TONES[tone] || TONES.neutral;
  const url = icon ? 'url(https://unpkg.com/lucide-static@0.469.0/icons/' + icon + '.svg)' : null;
  return (
    <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px 12px 16px', borderRadius: 'var(--radius-lg)', background: bg, color: fg,
      boxShadow: 'var(--shadow-lg)', maxWidth: 400, boxSizing: 'border-box', ...style }}>
      {icon && <span aria-hidden="true" style={{ width: 20, height: 20, flex: 'none', background: ic, WebkitMask: url + ' center/contain no-repeat', mask: url + ' center/contain no-repeat' }} />}
      <div style={{ flex: 1, minWidth: 0 }}>
        {title && <div style={{ font: 'var(--type-label)' }}>{title}</div>}
        {message && <div style={{ font: 'var(--type-body-sm)', opacity: .85 }}>{message}</div>}
      </div>
      {action && <button onClick={onAction} style={{ border: 0, background: 'transparent', color: ic, font: 'var(--fw-semibold) 14px/1 var(--font-body)', cursor: 'pointer', padding: '6px 4px' }}>{action}</button>}
    </div>
  );
}
