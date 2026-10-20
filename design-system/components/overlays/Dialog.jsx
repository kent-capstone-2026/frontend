import React from 'react';
export function Dialog({ open, title, description, children, actions, onClose, inline, style }) {
  if (!open) return null;
  const panel = (
    <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}
      style={{ width: '100%', maxWidth: 420, background: 'var(--surface-card)', borderRadius: 'var(--radius-xl)', padding: 24, boxShadow: 'var(--shadow-lg)', boxSizing: 'border-box', display: 'grid', gap: 16, ...style }}>
      {(title || description) && <div style={{ display: 'grid', gap: 6 }}>
        {title && <h2 style={{ margin: 0, font: 'var(--type-h2)', color: 'var(--text-heading)' }}>{title}</h2>}
        {description && <p style={{ margin: 0, font: 'var(--type-body)', color: 'var(--text-muted)' }}>{description}</p>}
      </div>}
      {children}
      {actions && <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
  if (inline) return panel;
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'var(--surface-overlay)', backdropFilter: 'blur(3px)', display: 'grid', placeItems: 'center', padding: 20 }}>
      {panel}
    </div>
  );
}
