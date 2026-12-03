function LibraryScreen({ books, onOpenScan, cols = 3 }) {
  const { BookCover, Card, ProgressBar, Tabs, IconButton, Button } = window.BookbindingDesignSystem_bb270b;
  const [shelf, setShelf] = React.useState('all');
  const r = window.BR_DATA.reading;
  const count = (s) => books.filter((b) => b.shelf === s).length;
  const shown = shelf === 'all' ? books : books.filter((b) => b.shelf === shelf);
  return <div style={{ flex: 1, minWidth: 0, overflowX: 'hidden', overflowY: 'auto', padding: '6px 20px 24px' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
      <h1 style={{ margin: 0, font: 'var(--type-h1)', color: 'var(--text-heading)' }}>Library</h1>
      <div style={{ display: 'flex', gap: 8 }}><IconButton icon="search" label="Search" size="sm" /><IconButton icon="bell" label="Notifications" size="sm" /></div>
    </div>
    <Card variant="brand" shape="leaf" padding={18} interactive>
      <div style={{ display: 'flex', gap: 16 }}>
        <BookCover isbn={r.isbn} title={r.title} author={r.author} tone={r.tone} width={86} style={{ boxShadow: 'var(--shadow-cover), 0 0 0 1px rgba(255,255,255,.1)' }} />
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'space-between' }}>
          <div><Eyebrow style={{ color: 'var(--moss-100)' }}>Currently reading</Eyebrow>
            <div style={{ font: 'var(--type-h2)', marginTop: 6 }}>{r.title}</div>
            <div style={{ font: 'var(--type-body-sm)', opacity: .85 }}>{r.author}</div></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6 }}>
            <div style={{ height: 8, borderRadius: 99, background: 'rgba(0,0,0,.2)' }}><div style={{ width: r.pct + '%', height: '100%', borderRadius: 99, background: 'var(--ochre-300)' }} /></div>
            <div style={{ font: 'var(--fw-medium) 12px/1 var(--font-mono)', opacity: .9 }}>p. {r.page} of {r.pages} · {r.pct}%</div>
          </div>
        </div>
      </div>
    </Card>
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '26px 0 6px' }}>
      <h2 style={{ margin: 0, font: 'var(--type-h1)', fontSize: 30, color: 'var(--text-heading)' }}>Your shelves</h2>
      <span style={{ font: 'var(--type-numeral)', fontSize: 13, color: 'var(--text-muted)' }}>{books.length + 1} books</span>
    </div>
    <div style={{ overflowX: 'auto', margin: '0 -20px', padding: '0 20px' }}>
      <Tabs variant="underline" value={shelf} onChange={setShelf} items={[{ value: 'all', label: 'All' }, { value: 'want', label: 'Want to read', count: count('want') }, { value: 'finished', label: 'Finished', count: count('finished') }]} />
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + cols + ', minmax(0,1fr))', gap: '20px 14px', marginTop: 18 }}>
      {shown.map((b, i) => <div key={b.title + i} onClick={() => openBook(b)} style={{ cursor: 'pointer', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8, animation: b.fresh ? 'brIn var(--dur-slow) var(--ease-spring) both' : undefined, animationDelay: (b.fresh ? i * 60 : 0) + 'ms' }}>
        <div style={{ position: 'relative' }}><BookCover isbn={b.isbn} title={b.title} author={b.author} tone={b.tone} width={({ 2: 155, 3: 100, 4: 72 })[cols]} />
          {b.fresh && <span style={{ position: 'absolute', top: -6, right: -6, width: 14, height: 14, borderRadius: '50%', background: 'var(--ochre-300)', boxShadow: '0 0 0 3px var(--surface-page)' }} />}</div>
        <div style={{ font: 'var(--fw-semibold) 13px/1.25 var(--font-body)', color: 'var(--text-heading)', textWrap: 'pretty' }}>{b.title}</div>
      </div>)}
    </div>
    <Card variant="sunken" padding={18} style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ flex: 1 }}><div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>Finished a book?</div><div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>Scan its cover to log it, or snap a whole shelf.</div></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6 }}><Button size="sm" icon="book-open" onClick={() => onOpenScan('book')}>Book</Button><Button size="sm" variant="outline" icon="library" onClick={() => onOpenScan('shelf')}>Shelf</Button></div>
    </Card>
  </div>;
}
window.LibraryScreen = LibraryScreen;
