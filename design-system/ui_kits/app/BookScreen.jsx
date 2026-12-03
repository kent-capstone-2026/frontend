const BR_FORMATS = [
  { id: 'hardcover', label: 'Hardcover', icon: 'book', base: 27 },
  { id: 'paperback', label: 'Paperback', icon: 'book-open', base: 17 },
  { id: 'ebook', label: 'Ebook', icon: 'tablet', base: 11 },
  { id: 'audio', label: 'Audio', icon: 'headphones', base: 22 },
];
const BR_RETAILERS = {
  hardcover: [['Bookshop.org', 'Supports independent bookshops', 'store', 1.0, 'Indie pick'], ['Amazon', 'Free delivery with Prime', 'package', .86], ['Barnes & Noble', 'Pick up in store', 'map-pin', .95]],
  paperback: [['Bookshop.org', 'Supports independent bookshops', 'store', 1.0, 'Indie pick'], ['Amazon', 'Free delivery with Prime', 'package', .82], ['Barnes & Noble', 'Pick up in store', 'map-pin', .97], ['ThriftBooks', 'Used · good condition', 'recycle', .45]],
  ebook: [['Kobo', 'EPUB · read on any device', 'tablet', .92], ['Kindle', 'Kindle devices and app', 'tablet-smartphone', 1.0], ['Apple Books', 'iPhone, iPad and Mac', 'smartphone', 1.0]],
  audio: [['Libro.fm', 'Supports independent bookshops', 'headphones', .9, 'Indie pick'], ['Audible', 'Or 1 credit with membership', 'headphones', 1.1]],
};
function brHash(s) { return [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); }
function BookScreen({ book, onClose, onWant, saved, onBuy }) {
  const { BookCover, Button, IconButton, Badge, Tabs, Avatar } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [format, setFormat] = React.useState('paperback');
  const buyRef = React.useRef(null);
  const scrollRef = React.useRef(null);
  const h = brHash(book.title);
  const rating = (3.8 + (h % 12) / 10).toFixed(1);
  const ratings = (1200 + (h % 90) * 377).toLocaleString();
  const pages = book.pages || 240 + (h % 380);
  const fmt = BR_FORMATS.find((f) => f.id === format);
  const offers = BR_RETAILERS[format].map(([name, note, icon, k, tag]) => ({ name, note, icon, tag, price: Math.max(3.99, Math.round(fmt.base * k * (0.9 + (h % 20) / 100)) - 0.01) })).sort((a, b) => a.price - b.price);
  const from = Math.min(...BR_FORMATS.map((f) => Math.round(f.base * .45 * (0.9 + (h % 20) / 100)) - 0.01).filter((p) => p > 3), offers[0].price);
  const readers = D.friends.filter((f) => f.reading === book.title).map((f) => f.name).concat((D.recs.find((r) => r.title === book.title) || {}).friends || []).concat((D.groupPopular.find((r) => r.title === book.title) || {}).readers || []);
  const uniq = [...new Set(readers)];
  const blurb = (D.blurbs || {})[book.title];
  const own = D.library.find((b) => b.title === book.title);
  const isSaved = saved.includes(book.title) || (own && own.shelf === 'want');
  const toBuy = () => { const s = scrollRef.current, t = buyRef.current; if (s && t) s.scrollTo({ top: t.offsetTop - 12, behavior: 'smooth' }); };
  return <div style={{ position: 'absolute', inset: 0, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', zIndex: 22, animation: 'brSlide var(--dur-base) var(--ease-out) both' }}>
    <StatusBar />
    <div style={{ padding: '6px 20px 0', display: 'flex', justifyContent: 'space-between' }}>
      <IconButton icon="arrow-left" label="Back" size="sm" onClick={onClose} />
      <div style={{ display: 'flex', gap: 8 }}><IconButton icon="share-2" label="Share" size="sm" /><IconButton icon="more-horizontal" label="More" size="sm" /></div>
    </div>
    <div ref={scrollRef} style={{ flex: 1, minWidth: 0, overflowY: 'auto', overflowX: 'hidden', padding: '12px 20px 24px', position: 'relative' }}>
      <div style={{ display: 'grid', justifyItems: 'center', textAlign: 'center', gap: 6 }}>
        <BookCover isbn={book.isbn} title={book.title} author={book.author} tone={book.tone} width={150} style={{ boxShadow: 'var(--shadow-cover), 0 18px 36px rgba(47,40,33,.22)' }} />
        <h1 style={{ margin: '16px 0 0', font: 'var(--type-h1)', fontSize: 28, color: 'var(--text-heading)', textWrap: 'balance' }}>{book.title}</h1>
        <div style={{ font: 'var(--type-body)', color: 'var(--text-muted)' }}>{book.author}</div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 6, font: 'var(--fw-medium) 13px/1 var(--font-mono)', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', gap: 4, alignItems: 'center', color: 'var(--text-heading)' }}><BrIcon name="star" size={15} color="var(--ochre-400)" />{rating}</span>
          <span>{ratings} ratings</span><span>{pages} pp</span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
        {own && own.shelf !== 'want' ? <Badge tone="moss" variant="solid" icon="check">{own.shelf === 'finished' ? 'Finished' : 'Reading'}</Badge> : null}
        {own ? <Badge tone="neutral" icon="library">In your library</Badge> : null}
      </div>
      {uniq.length > 0 && <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginTop: 14, font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}><AvatarStack names={uniq.slice(0, 3)} size={22} /><span>{uniq.length === 1 ? uniq[0].split(' ')[0] + ' has read this' : uniq[0].split(' ')[0] + ' and ' + (uniq.length - 1) + ' more friends read this'}</span></div>}
      {blurb && <p style={{ font: 'var(--type-body)', fontSize: 15, color: 'var(--text-body)', margin: '20px 0 0', textWrap: 'pretty' }}>{blurb}</p>}

      <div ref={buyRef} style={{ minWidth: 0, overflow: 'hidden', marginTop: 26, padding: 16, borderRadius: 'var(--radius-leaf)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
          <h2 style={{ margin: 0, font: 'var(--type-h2)', fontSize: 22, color: 'var(--text-heading)' }}>Get this book</h2>
          <span style={{ font: 'var(--fw-medium) 12px/1 var(--font-mono)', color: 'var(--text-muted)' }}>from ${from.toFixed(2)}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 6, marginTop: 14 }}>
          {BR_FORMATS.map((f) => { const on = f.id === format; return <button key={f.id} onClick={() => setFormat(f.id)} aria-pressed={on} style={{ display: 'grid', justifyItems: 'center', gap: 6, padding: '10px 2px', borderRadius: 'var(--radius-md)', cursor: 'pointer', border: '1.5px solid ' + (on ? 'var(--bark-900)' : 'var(--border-default)'), background: on ? 'var(--paper-50)' : 'transparent', color: on ? 'var(--text-heading)' : 'var(--text-muted)', font: 'var(--fw-semibold) 12px/1 var(--font-body)' }}><BrIcon name={f.icon} size={20} />{f.label}</button>; })}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8, marginTop: 14 }}>
          {offers.map((o, i) => <div key={o.name} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, padding: '10px 10px 10px 12px', borderRadius: 'var(--radius-md)', background: i === 0 ? 'var(--moss-50)' : 'var(--surface-sunken)', boxShadow: i === 0 ? 'inset 0 0 0 1.5px var(--moss-200)' : 'none' }}>
            <span style={{ width: 36, height: 36, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', display: 'grid', placeItems: 'center', background: 'var(--surface-card)', color: 'var(--bark-800)' }}><BrIcon name={o.icon} size={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}><span style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>{o.name}</span>{i === 0 && <Badge tone="moss">Best price</Badge>}{o.tag && <Badge tone="ochre">{o.tag}</Badge>}</div>
              <div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.note}</div>
            </div>
            <Button size="sm" variant={i === 0 ? 'primary' : 'outline'} iconRight="external-link" onClick={() => onBuy(book, o, fmt)}>${o.price.toFixed(2)}</Button>
          </div>)}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 14, font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)' }}>
          <BrIcon name="info" size={14} style={{ marginTop: 2 }} /><span>Bookbinding earns a small commission when you buy through these links, at no extra cost to you. Prices are set by each retailer.</span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, padding: 14, borderRadius: 'var(--radius-lg)', background: 'var(--surface-sunken)' }}>
        <BrIcon name="landmark" size={20} color="var(--bark-700)" />
        <div style={{ flex: 1, font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}><b style={{ color: 'var(--text-heading)', fontWeight: 600 }}>Borrow it free</b> from your local library with Libby</div>
        <BrIcon name="chevron-right" size={18} color="var(--bark-300)" />
      </div>
    </div>
    <div style={{ display: 'flex', gap: 10, padding: '12px 20px 34px', background: 'rgba(252,250,245,.9)', backdropFilter: 'var(--blur-glass)', WebkitBackdropFilter: 'var(--blur-glass)', borderTop: '1px solid var(--border-subtle)' }}>
      <Button variant="outline" icon={isSaved ? 'check' : 'bookmark-plus'} onClick={() => !isSaved && onWant(book)} style={{ flex: '0 0 auto' }}>{isSaved ? 'Saved' : 'Save'}</Button>
      <Button variant="secondary" fullWidth icon="shopping-bag" onClick={toBuy} style={{ flex: 1 }}>Buy · from ${from.toFixed(2)}</Button>
    </div>
  </div>;
}
window.BookScreen = BookScreen;
