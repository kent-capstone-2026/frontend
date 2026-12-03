function BrIcon(p) { const I = window.BookbindingDesignSystem_bb270b.Icon; return <I {...p} />; }
function StatusBar({ dark }) {
  const c = dark ? 'var(--paper-50)' : 'var(--bark-900)';
  return <div style={{ height: 50, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 30px 0', color: c, font: 'var(--fw-semibold) 16px/1 var(--font-body)', position: 'relative', zIndex: 5 }}>
    <span>9:41</span><span style={{ display: 'flex', gap: 6 }}><BrIcon name="signal" size={17} /><BrIcon name="wifi" size={17} /><BrIcon name="battery-full" size={20} /></span>
  </div>;
}
function Phone({ children, vars }) {
  return <div style={{ width: 390, height: 844, borderRadius: 54, background: 'var(--bark-900)', padding: 10, boxShadow: 'var(--shadow-lg)', flex: 'none' }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 44, overflow: 'hidden', background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', ...vars }}>
      <div style={{ position: 'absolute', top: 11, left: '50%', transform: 'translateX(-50%)', width: 120, height: 34, borderRadius: 20, background: '#000', zIndex: 30 }} />
      {children}
    </div>
  </div>;
}
function TabBar({ tab, onTab, badge }) {
  const item = (id, icon, label) => {
    const on = tab === id;
    return <button key={id} onClick={() => onTab(id)} style={{ flex: 1, border: 0, background: 'transparent', display: 'grid', justifyItems: 'center', gap: 4, cursor: 'pointer', color: on ? 'var(--moss-700)' : 'var(--bark-400)', font: 'var(--fw-semibold) 11px/1 var(--font-body)', padding: '10px 0', position: 'relative' }}>
      <BrIcon name={icon} size={24} />{label}
      {badge && badge[id] ? <span style={{ position: 'absolute', top: 6, left: '56%', minWidth: 16, height: 16, padding: '0 4px', borderRadius: 99, background: 'var(--clay-500)', color: 'var(--paper-50)', font: 'var(--fw-semibold) 10px/16px var(--font-mono)' }}>{badge[id]}</span> : null}
    </button>;
  };
  return <div style={{ flex: 'none', display: 'flex', alignItems: 'flex-start', padding: '4px 10px 26px', background: 'rgba(252,250,245,.86)', backdropFilter: 'var(--blur-glass)', WebkitBackdropFilter: 'var(--blur-glass)', borderTop: '1px solid var(--border-subtle)', position: 'relative', zIndex: 6 }}>
    {item('home', 'house', 'Home')}
    {item('library', 'library', 'Library')}
    <div style={{ flex: 1, display: 'grid', justifyItems: 'center' }}>
      <button aria-label="Scan shelf" onClick={() => onTab('scan')} style={{ width: 60, height: 60, marginTop: -18, borderRadius: 'var(--radius-leaf)', border: 0, background: 'var(--moss-600)', color: 'var(--paper-50)', boxShadow: 'var(--stamp-moss), var(--shadow-md)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><BrIcon name="scan-line" size={26} /></button>
    </div>
    {item('community', 'users', 'Community')}
    {item('games', 'brain', 'Games')}
  </div>;
}
function Eyebrow({ children, style }) { return <div style={{ font: 'var(--type-eyebrow)', letterSpacing: 'var(--tracking-wide)', textTransform: 'uppercase', color: 'var(--text-muted)', ...style }}>{children}</div>; }
function SectionHead({ title, action, onAction, style }) {
  return <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, margin: '28px 0 12px', ...style }}>
    <h2 style={{ margin: 0, flex: '1 1 auto', minWidth: 0, font: 'var(--type-h2)', fontSize: 23, color: 'var(--text-heading)', textWrap: 'balance' }}>{title}</h2>
    {action && <button onClick={onAction} style={{ border: 0, background: 'transparent', padding: 0, color: 'var(--text-link)', font: 'var(--type-label)', cursor: 'pointer', whiteSpace: 'nowrap' }}>{action}</button>}
  </div>;
}
function Rail({ children }) { return <div style={{ display: 'flex', gap: 14, overflowX: 'auto', margin: '0 -20px', padding: '4px 20px 10px', scrollbarWidth: 'none' }}>{children}</div>; }
function openBook(b) { window.BR_openBook && window.BR_openBook(b); }
function BookTile({ book, width = 104, sub, children, onClick }) {
  const { BookCover } = window.BookbindingDesignSystem_bb270b;
  return <div onClick={onClick || (() => openBook(book))} style={{ width, flex: 'none', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8, alignContent: 'start', cursor: 'pointer' }}>
    <BookCover isbn={book.isbn} title={book.title} author={book.author} tone={book.tone} width={width} />
    <div>
      <div style={{ font: 'var(--fw-semibold) 13px/1.25 var(--font-body)', color: 'var(--text-heading)', textWrap: 'pretty', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{book.title}</div>
      {sub !== false && <div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub || book.author}</div>}
    </div>
    {children}
  </div>;
}
function AvatarStack({ names, size = 24 }) {
  const { Avatar } = window.BookbindingDesignSystem_bb270b;
  return <span style={{ display: 'inline-flex' }}>{names.map((n, i) => <Avatar key={n} name={n} size={size} style={{ marginLeft: i ? -size * .3 : 0, boxShadow: '0 0 0 2px var(--surface-page)' }} />)}</span>;
}
Object.assign(window, { openBook, BrIcon, StatusBar, Phone, TabBar, Eyebrow, SectionHead, Rail, BookTile, AvatarStack });
