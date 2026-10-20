import React from 'react';
export function AnswerOption({ letter, children, state = 'idle', onClick, disabled, style }) {
  const [press, setPress] = React.useState(false);
  const S = {
    idle:     ['var(--surface-card)', 'var(--bark-900)', 'var(--stamp-ink)', 'var(--text-heading)', 'var(--paper-200)'],
    selected: ['var(--ochre-100)', 'var(--bark-900)', 'var(--stamp-ink)', 'var(--text-heading)', 'var(--ochre-300)'],
    correct:  ['var(--moss-600)', 'var(--moss-800)', 'var(--stamp-moss)', 'var(--text-on-brand)', 'var(--moss-400)'],
    wrong:    ['var(--clay-50)', 'var(--clay-500)', '0 3px 0 var(--clay-500)', 'var(--clay-700)', 'var(--clay-100)'],
    dimmed:   ['var(--surface-card)', 'var(--border-default)', 'none', 'var(--text-subtle)', 'var(--paper-200)'],
  }[state] || [];
  const [bg, border, stamp, fg, chip] = S;
  const icon = state === 'correct' ? 'check' : state === 'wrong' ? 'x' : null;
  const url = icon ? 'url(https://unpkg.com/lucide-static@0.469.0/icons/' + icon + '.svg)' : null;
  const pressed = press && !disabled;
  return (
    <button type="button" onClick={onClick} disabled={disabled} onMouseDown={() => setPress(true)} onMouseUp={() => setPress(false)} onMouseLeave={() => setPress(false)}
      style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', minHeight: 60, padding: '10px 16px 10px 10px', marginBottom: 3, textAlign: 'left',
        background: bg, color: fg, border: '1.5px solid ' + border, borderRadius: 'var(--radius-lg)', boxShadow: pressed ? 'none' : stamp,
        transform: pressed ? 'translateY(3px)' : 'none', cursor: disabled ? 'default' : 'pointer', font: 'var(--fw-medium) 16px/1.3 var(--font-body)',
        transition: 'background var(--dur-base) var(--ease-out), transform var(--dur-instant) var(--ease-out)', ...style }}>
      <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', display: 'grid', placeItems: 'center', background: chip,
        color: state === 'correct' ? 'var(--moss-800)' : 'var(--bark-900)', font: 'var(--fw-semibold) 14px/1 var(--font-mono)' }}>
        {icon ? <span style={{ width: 18, height: 18, background: 'currentColor', WebkitMask: url + ' center/contain no-repeat', mask: url + ' center/contain no-repeat' }} /> : letter}
      </span>
      <span style={{ flex: 1 }}>{children}</span>
    </button>
  );
}
