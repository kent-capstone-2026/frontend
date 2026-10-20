import React from 'react';
import { Avatar } from '../display/Avatar.jsx';
export function LeaderboardRow({ rank, name, points, detail, delta, isYou, style }) {
  const medal = { 1: ['var(--ochre-300)', 'var(--bark-900)'], 2: ['var(--paper-300)', 'var(--bark-900)'], 3: ['var(--clay-200)', 'var(--bark-900)'] }[rank];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 'var(--radius-md)',
      background: isYou ? 'var(--moss-50)' : 'transparent', boxShadow: isYou ? 'inset 0 0 0 1.5px var(--moss-200)' : 'none', ...style }}>
      <span style={{ width: 28, height: 28, flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', background: medal ? medal[0] : 'transparent',
        color: medal ? medal[1] : 'var(--text-subtle)', font: 'var(--fw-semibold) 13px/1 var(--font-mono)' }}>{rank}</span>
      <Avatar name={name} size={36} ring={rank === 1} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ font: 'var(--type-label)', fontSize: 15, color: 'var(--text-heading)' }}>{name}{isYou && <span style={{ color: 'var(--moss-600)', fontWeight: 500 }}> · you</span>}</div>
        {detail && <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)' }}>{detail}</div>}
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ font: 'var(--type-numeral)', color: 'var(--text-heading)' }}>{points.toLocaleString()}</div>
        {delta != null && <div style={{ font: 'var(--fw-medium) 11px/1.4 var(--font-mono)', color: delta >= 0 ? 'var(--moss-600)' : 'var(--clay-500)' }}>{delta >= 0 ? '▲ ' : '▼ '}{Math.abs(delta)}</div>}
      </div>
    </div>
  );
}
