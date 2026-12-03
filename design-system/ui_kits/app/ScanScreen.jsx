function ScanScreen({ onClose, onAdd, initialMode = 'book' }) {
  const { IconButton, Button, Checkbox, BookCover, Badge, Tabs, Switch } = window.BookbindingDesignSystem_bb270b;
  const [mode, setMode] = React.useState(initialMode);
  const [stage, setStage] = React.useState('camera');
  const found = window.BR_DATA.scanned;
  const single = window.BR_DATA.scannedBook;
  const [picked, setPicked] = React.useState(found.map(() => true));
  const [status, setStatus] = React.useState('finished');
  const [rating, setRating] = React.useState(0);
  const [share, setShare] = React.useState(true);
  React.useEffect(() => { if (stage === 'working') { const t = setTimeout(() => setStage('results'), mode === 'book' ? 900 : 1400); return () => clearTimeout(t); } }, [stage, mode]);
  const isBook = mode === 'book';
  const corner = (x, y, inset) => ({ position: 'absolute', [x ? 'right' : 'left']: inset.x, [y ? 'bottom' : 'top']: inset.y, width: 32, height: 32, borderColor: 'var(--ochre-300)', borderStyle: 'solid', borderWidth: (y ? '0 ' : '3px ') + (x ? '3px ' : '0 ') + (y ? '3px ' : '0 ') + (x ? '0' : '3px'), borderRadius: 6, transition: 'all var(--dur-slow) var(--ease-spring)' });
  const inset = isBook ? { x: 72, y: 60 } : { x: 22, y: 22 };

  if (stage !== 'results') return <div style={{ position: 'absolute', inset: 0, background: 'var(--bark-900)', display: 'flex', flexDirection: 'column', zIndex: 20 }}>
    <StatusBar dark />
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 20px' }}><IconButton icon="x" label="Close" variant="glass" onClick={onClose} /><IconButton icon="zap" label="Flash" variant="glass" /></div>
    <div style={{ flex: 1, margin: '14px 20px', position: 'relative', borderRadius: 'var(--radius-xl)', background: 'var(--texture-grain), var(--bark-800)', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
      <div style={{ font: 'var(--type-body-sm)', color: 'var(--bark-300)', textAlign: 'center', padding: 30 }}>Camera viewfinder<br />(live feed placeholder)</div>
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => <span key={i} style={corner(x, y, inset)} />)}
      {stage === 'working' && <div style={{ position: 'absolute', left: inset.x, right: inset.x, height: 3, borderRadius: 3, background: 'var(--ochre-300)', boxShadow: '0 0 18px var(--ochre-300)', animation: 'brSweep ' + (isBook ? '.9s' : '1.4s') + ' var(--ease-in-out) infinite' }} />}
    </div>
    <div style={{ textAlign: 'center', color: 'var(--paper-50)', padding: '4px 30px 14px' }}>
      <div style={{ font: 'var(--type-h2)' }}>{stage === 'working' ? (isBook ? 'Finding your book…' : 'Reading spines…') : (isBook ? 'Point at the cover or barcode' : 'Fit the whole shelf in frame')}</div>
      <div style={{ font: 'var(--type-body-sm)', color: 'var(--bark-300)', marginTop: 4 }}>{isBook ? 'Just finished or just started? Log it in one tap.' : 'Good light helps. Tilted books are fine.'}</div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: 18 }}>
      <div style={{ display: 'inline-flex', gap: 2, padding: 4, borderRadius: 99, background: 'rgba(252,250,245,.12)' }}>
        {[['book', 'book-open', 'Book'], ['shelf', 'library', 'Shelf']].map(([id, ic, l]) => <button key={id} onClick={() => stage === 'camera' && setMode(id)} style={{ display: 'flex', alignItems: 'center', gap: 6, height: 34, padding: '0 16px', border: 0, borderRadius: 99, cursor: 'pointer', background: mode === id ? 'var(--paper-50)' : 'transparent', color: mode === id ? 'var(--bark-900)' : 'var(--paper-200)', font: 'var(--fw-semibold) 14px/1 var(--font-body)', transition: 'background var(--dur-fast) var(--ease-out)' }}><BrIcon name={ic} size={16} />{l}</button>)}
      </div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'center', padding: '0 0 40px' }}>
      <button aria-label="Capture" onClick={() => setStage('working')} style={{ width: 78, height: 78, borderRadius: '50%', border: '4px solid var(--paper-50)', background: 'transparent', padding: 5, cursor: 'pointer' }}><span style={{ display: 'block', width: '100%', height: '100%', borderRadius: '50%', background: stage === 'working' ? 'var(--ochre-300)' : 'var(--paper-50)', transition: 'background var(--dur-base) var(--ease-out)' }} /></button>
    </div>
  </div>;

  if (isBook) {
    const label = { reading: 'Start reading', finished: 'Log as finished', want: 'Save for later' }[status];
    return <div style={{ position: 'absolute', inset: 0, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', zIndex: 20 }}>
      <StatusBar />
      <div style={{ padding: '6px 20px 0', display: 'flex', alignItems: 'center', gap: 12 }}><IconButton icon="arrow-left" label="Back" size="sm" onClick={() => setStage('camera')} /><Eyebrow>Book scan · matched by cover</Eyebrow></div>
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '20px 20px 8px' }}>
        <div style={{ display: 'flex', gap: 16, animation: 'brIn var(--dur-slow) var(--ease-spring) both' }}>
          <BookCover isbn={single.isbn} title={single.title} author={single.author} tone={single.tone} width={112} />
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 6, minWidth: 0 }}>
            <Badge tone="moss" icon="check" style={{ justifySelf: 'start' }}>Found it</Badge>
            <div style={{ font: 'var(--type-h2)', color: 'var(--text-heading)', textWrap: 'balance' }}>{single.title}</div>
            <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>{single.author} · {single.pages} pages</div>
            <button style={{ justifySelf: 'start', border: 0, background: 'transparent', padding: 0, color: 'var(--text-link)', font: 'var(--type-label)', fontSize: 13, cursor: 'pointer' }}>Not this edition?</button>
          </div>
        </div>
        <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', margin: '26px 0 10px' }}>Where does it go?</div>
        <Tabs fullWidth value={status} onChange={setStatus} items={[{ value: 'reading', label: 'Reading' }, { value: 'finished', label: 'Finished' }, { value: 'want', label: 'Want to read' }]} />
        {status === 'finished' && <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, animation: 'brIn var(--dur-base) var(--ease-out) both' }}>
          <div>
            <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', marginBottom: 8 }}>How was it?</div>
            <div style={{ display: 'flex', gap: 6 }}>{[1, 2, 3, 4, 5].map((s) => <button key={s} aria-label={s + ' stars'} onClick={() => setRating(s)} style={{ width: 44, height: 44, border: 0, borderRadius: 'var(--radius-leaf-sm)', background: s <= rating ? 'var(--ochre-100)' : 'var(--surface-sunken)', display: 'grid', placeItems: 'center', cursor: 'pointer', transform: s === rating ? 'scale(1.08)' : 'none', transition: 'transform var(--dur-base) var(--ease-spring), background var(--dur-fast) var(--ease-out)' }}><BrIcon name="star" size={22} color={s <= rating ? 'var(--ochre-500)' : 'var(--bark-300)'} /></button>)}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }}>
            <Switch label="Share to Community feed" checked={share} onChange={setShare} />
            <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)' }}>Counts toward your 2026 goal: 19 of 30. Sunday Readers get +10 group points.</div>
          </div>
        </div>}
        {status === 'reading' && <div style={{ marginTop: 16, font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>We'll add it to Currently reading and track your progress.</div>}
        {status === 'want' && <div style={{ marginTop: 16, font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>Saved books help tune your picks on Home.</div>}
      </div>
      <div style={{ padding: '14px 20px 40px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8 }}>
        <Button fullWidth size="lg" icon={status === 'finished' ? 'check' : status === 'reading' ? 'book-open' : 'bookmark-plus'} onClick={() => onAdd([{ ...single, shelf: status, rating }], { single: true, share })}>{label}</Button>
        <Button fullWidth variant="ghost" icon="scan-line" onClick={() => { setStage('camera'); setRating(0); }}>Scan another</Button>
      </div>
    </div>;
  }

  const n = picked.filter(Boolean).length;
  return <div style={{ position: 'absolute', inset: 0, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', zIndex: 20 }}>
    <StatusBar />
    <div style={{ padding: '6px 20px 0', display: 'flex', alignItems: 'center', gap: 12 }}><IconButton icon="arrow-left" label="Back" size="sm" onClick={() => setStage('camera')} /><Eyebrow>Shelf scan · just now</Eyebrow></div>
    <div style={{ padding: '18px 20px 8px' }}><h1 style={{ margin: 0, font: 'var(--type-h1)', color: 'var(--text-heading)' }}>We found {found.length} books</h1>
      <p style={{ margin: '6px 0 0', font: 'var(--type-body)', color: 'var(--text-muted)' }}>Untick anything that isn't yours.</p></div>
    <div style={{ flex: 1, overflowY: 'auto', padding: '8px 20px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10, alignContent: 'start' }}>
      {found.map((b, i) => <div key={b.title} onClick={() => setPicked(picked.map((p, j) => j === i ? !p : p))} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 10, background: 'var(--surface-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', cursor: 'pointer', opacity: picked[i] ? 1 : .55, transition: 'opacity var(--dur-fast) var(--ease-out)' }}>
        <BookCover isbn={b.isbn} title={b.title} tone={b.tone} size="xs" />
        <div style={{ flex: 1 }}><div style={{ font: 'var(--type-label)', fontSize: 15, color: 'var(--text-heading)' }}>{b.title}</div><div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>{b.author}</div></div>
        {i === 3 && <Badge tone="ochre">Check</Badge>}
        <div onClick={(e) => e.stopPropagation()}><Checkbox checked={picked[i]} onChange={(v) => setPicked(picked.map((p, j) => j === i ? v : p))} /></div>
      </div>)}
    </div>
    <div style={{ padding: '14px 20px 40px' }}><Button fullWidth size="lg" icon="library" disabled={!n} onClick={() => onAdd(found.filter((_, i) => picked[i]).map((b) => ({ ...b, shelf: 'want' })), { single: false })}>Add {n} to library</Button></div>
  </div>;
}
window.ScanScreen = ScanScreen;
