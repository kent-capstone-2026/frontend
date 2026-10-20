import React from 'react';
export function Tooltip({ content, children, placement = 'top', open, style }) {
  const [hover, setHover] = React.useState(false);
  const show = open !== undefined ? open : hover;
  const pos = placement === 'bottom' ? { top: '100%', marginTop: 8 } : { bottom: '100%', marginBottom: 8 };
  return (
    <span onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ position: 'relative', display: 'inline-flex' }}>
      {children}
      <span role="tooltip" style={{ position: 'absolute', left: '50%', ...pos, transform: 'translateX(-50%) ' + (show ? 'translateY(0)' : 'translateY(' + (placement === 'bottom' ? -4 : 4) + 'px)'),
        opacity: show ? 1 : 0, pointerEvents: 'none', whiteSpace: 'nowrap', padding: '7px 10px', borderRadius: 'var(--radius-leaf-sm)',
        background: 'var(--bark-900)', color: 'var(--paper-50)', font: 'var(--fw-medium) 13px/1.2 var(--font-body)', boxShadow: 'var(--shadow-md)', zIndex: 50,
        transition: 'opacity var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)', ...style }}>{content}</span>
    </span>
  );
}
