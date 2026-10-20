import React from 'react';
const TONES = ['moss', 'clay', 'ochre', 'slate', 'berry'];
export function Avatar({ name = '', src, size = 40, tone, ring, shape = 'circle', style }) {
  const initials = name.split(' ').filter((w) => /[A-Za-z]/.test(w[0] || '')).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
  const t = tone || TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
  const bg = t === 'ochre' ? 'var(--ochre-200)' : 'var(--' + t + '-' + (t === 'slate' || t === 'berry' ? '300' : '200') + ')';
  return (
    <span title={name} style={{ width: size, height: size, flex: 'none', borderRadius: shape === 'leaf' ? Math.round(size * .34) + 'px ' + Math.round(size * .1) + 'px ' + Math.round(size * .34) + 'px ' + Math.round(size * .1) + 'px' : '50%', display: 'inline-grid', placeItems: 'center',
      background: src ? 'center/cover url(' + src + ')' : bg, color: 'var(--bark-900)', font: 'var(--fw-semibold) ' + Math.round(size * .38) + 'px/1 var(--font-body)',
      boxShadow: ring ? '0 0 0 2px var(--surface-card), 0 0 0 4px ' + (ring === true ? 'var(--ochre-300)' : ring) : 'none', ...style }}>
      {!src && initials}
    </span>
  );
}
