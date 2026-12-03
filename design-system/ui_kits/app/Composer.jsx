const BR_PHOTO_TONES = ['var(--moss-400)', 'var(--clay-300)', 'var(--ochre-200)', 'var(--slate-300)', 'var(--berry-300)'];
function PhotoTile({ p, onRemove, tall }) {
  return <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: 'var(--texture-grain), ' + BR_PHOTO_TONES[p.tone % 5], aspectRatio: tall ? '4 / 5' : '1', display: 'grid', placeItems: 'center', color: 'rgba(33,28,23,.55)' }}>
    <div style={{ display: 'grid', justifyItems: 'center', gap: 4 }}><BrIcon name="image" size={22} /><span style={{ font: 'var(--fw-medium) 10px/1 var(--font-mono)', letterSpacing: '.06em', textTransform: 'uppercase' }}>{p.label}</span></div>
    {onRemove && <button aria-label="Remove photo" onClick={onRemove} style={{ position: 'absolute', top: 6, right: 6, width: 26, height: 26, borderRadius: '50%', border: 0, background: 'rgba(33,28,23,.7)', color: 'var(--paper-50)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><BrIcon name="x" size={14} /></button>}
  </div>;
}
function PhotoGrid({ photos, onRemove }) {
  const n = photos.length;
  return <div style={{ display: 'grid', gridTemplateColumns: n === 1 ? 'minmax(0,1fr)' : 'repeat(2, minmax(0,1fr))', gap: 6 }}>
    {photos.map((p, i) => <PhotoTile key={p.id} p={p} tall={n === 1} onRemove={onRemove ? () => onRemove(i) : null} />)}
  </div>;
}
function Stars({ value, onChange, size = 16 }) {
  return <div style={{ display: 'flex', gap: 2 }}>{[1, 2, 3, 4, 5].map((s) => <span key={s} onClick={onChange ? () => onChange(s) : undefined} style={{ cursor: onChange ? 'pointer' : 'default', display: 'inline-flex', padding: onChange ? 3 : 0 }}><BrIcon name="star" size={size} color={s <= value ? 'var(--ochre-400)' : 'var(--paper-300)'} /></span>)}</div>;
}
function BookChip({ book, rating, onRate, onRemove }) {
  const { BookCover } = window.BookbindingDesignSystem_bb270b;
  return <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 10, borderRadius: 'var(--radius-md)', background: 'var(--surface-sunken)' }}>
    <span onClick={() => !onRemove && openBook(book)} style={{ cursor: onRemove ? 'default' : 'pointer', display: 'inline-flex' }}><BookCover isbn={book.isbn} title={book.title} tone={book.tone} width={44} /></span>
    <div style={{ flex: 1, minWidth: 0, display: 'grid', gap: 3 }}>
      <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{book.title}</div>
      <div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{book.author}</div>
      {(rating || onRate) ? <Stars value={rating || 0} onChange={onRate} size={onRate ? 18 : 14} /> : null}
    </div>
    {onRemove ? <button aria-label="Remove book" onClick={onRemove} style={{ border: 0, background: 'transparent', padding: 6, cursor: 'pointer', color: 'var(--bark-500)', display: 'flex' }}><BrIcon name="x" size={16} /></button> : <BrIcon name="chevron-right" size={18} color="var(--bark-300)" />}
  </div>;
}
function QuoteBlock({ text, page, book }) {
  return <div style={{ padding: '14px 16px', borderRadius: 'var(--radius-md)', background: 'var(--surface-sunken)', borderLeft: 0 }}>
    <div style={{ font: 'var(--fw-regular) 18px/1.35 var(--font-display)', color: 'var(--text-heading)', textWrap: 'pretty' }}>“{text}”</div>
    <div style={{ marginTop: 8, font: 'var(--fw-medium) 11px/1.4 var(--font-mono)', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{book ? book.title : ''}{page ? ' · p. ' + page : ''}</div>
  </div>;
}
function Poll({ poll, id }) {
  const [vote, setVote] = React.useState(null);
  const total = poll.votes.reduce((a, b) => a + b, 0) + (vote !== null ? 1 : 0);
  return <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6 }}>
    {poll.options.map((o, i) => { const v = poll.votes[i] + (vote === i ? 1 : 0); const pct = total ? Math.round((v / total) * 100) : 0; const on = vote === i; return <button key={i} onClick={() => vote === null && setVote(i)} style={{ position: 'relative', overflow: 'hidden', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 42, padding: '0 14px', borderRadius: 'var(--radius-md)', border: '1.5px solid ' + (on ? 'var(--moss-600)' : 'var(--border-default)'), background: 'var(--surface-card)', cursor: vote === null ? 'pointer' : 'default', textAlign: 'left', font: 'var(--fw-medium) 14px/1.3 var(--font-body)', color: 'var(--text-heading)' }}>
      {vote !== null && <span style={{ position: 'absolute', inset: 0, width: pct + '%', background: on ? 'var(--moss-100)' : 'var(--paper-200)', transition: 'width var(--dur-slow) var(--ease-out)' }} />}
      <span style={{ position: 'relative', minWidth: 0, display: 'flex', alignItems: 'center', gap: 6 }}>{on && <BrIcon name="check" size={14} color="var(--moss-600)" />}{o}</span>
      {vote !== null && <span style={{ position: 'relative', font: 'var(--fw-semibold) 12px/1 var(--font-mono)' }}>{pct}%</span>}
    </button>; })}
    <div style={{ font: 'var(--fw-medium) 11px/1.4 var(--font-mono)', color: 'var(--text-subtle)' }}>{total} votes{vote === null ? ' · tap to vote' : ''}</div>
  </div>;
}
function PostBody({ item }) {
  const [shown, setShown] = React.useState(!item.spoiler);
  const content = <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>
    {item.text && <div style={{ font: 'var(--type-body)', fontSize: 15, color: 'var(--text-body)', textWrap: 'pretty', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{item.text}</div>}
    {item.quote && <QuoteBlock text={item.quote.text} page={item.quote.page} book={item.book} />}
    {item.photos && item.photos.length > 0 && <PhotoGrid photos={item.photos} />}
    {item.poll && <Poll poll={item.poll} />}
    {item.book && <BookChip book={item.book} rating={item.rating} />}
  </div>;
  if (shown) return content;
  return <div onClick={() => setShown(true)} style={{ position: 'relative', cursor: 'pointer', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
    <div style={{ filter: 'blur(9px)', opacity: .6, pointerEvents: 'none' }}>{content}</div>
    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(237,228,211,.45)' }}><span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 99, background: 'var(--bark-900)', color: 'var(--paper-50)', font: 'var(--type-label)', fontSize: 13 }}><BrIcon name="eye-off" size={15} />Spoiler{item.book ? ' for ' + item.book.title : ''} · tap to show</span></div>
  </div>;
}
function Composer({ preset, books, groups, onPost, onClose }) {
  const { Avatar, Button, IconButton, Input, Switch } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [text, setText] = React.useState('');
  const [photos, setPhotos] = React.useState([]);
  const [book, setBook] = React.useState(preset === 'book' || preset === 'quote' ? { title: D.reading.title, author: D.reading.author, isbn: D.reading.isbn, tone: D.reading.tone } : null);
  const [rating, setRating] = React.useState(0);
  const [quote, setQuote] = React.useState(preset === 'quote' ? { text: '', page: '' } : null);
  const [poll, setPoll] = React.useState(preset === 'poll' ? ['', ''] : null);
  const [spoiler, setSpoiler] = React.useState(false);
  const [audience, setAudience] = React.useState('Everyone');
  const [picker, setPicker] = React.useState(false);
  const [audOpen, setAudOpen] = React.useState(false);
  const [q, setQ] = React.useState('');
  const taRef = React.useRef(null);
  React.useEffect(() => { if (preset === 'photo') addPhoto(); setTimeout(() => taRef.current && taRef.current.focus(), 250); }, []);
  const addPhoto = () => setPhotos((p) => p.length >= 4 ? p : [...p, { id: Date.now() + Math.random(), tone: p.length + (Date.now() % 5), label: 'Photo ' + (p.length + 1) }]);
  const pollOk = !poll || poll.filter((o) => o.trim()).length >= 2;
  const quoteOk = !quote || quote.text.trim();
  const can = (text.trim() || photos.length || book || (quote && quote.text.trim()) || poll) && pollOk && quoteOk;
  const post = () => onPost({ id: 'm' + Date.now(), type: 'status', who: D.me.name, time: 'Just now', text: text.trim(), photos, book, rating: book ? rating : 0, quote: quote && quote.text.trim() ? { text: quote.text.trim(), page: quote.page } : null, poll: poll ? { options: poll.filter((o) => o.trim()), votes: poll.filter((o) => o.trim()).map(() => 0) } : null, spoiler, group: audience !== 'Everyone' && audience !== 'Friends' ? audience : null, audience, likes: 0, comments: 0 });
  const placeholder = quote ? 'Why does this line stay with you?' : poll ? 'Ask the bookworms something…' : book ? 'What did you think?' : photos.length ? 'Say something about this…' : "What's on your mind?";
  const pool = [{ title: D.reading.title, author: D.reading.author, isbn: D.reading.isbn, tone: D.reading.tone }, ...books].filter((b, i, a) => a.findIndex((x) => x.title === b.title) === i).filter((b) => !q || (b.title + b.author).toLowerCase().includes(q.toLowerCase()));
  return <div style={{ position: 'absolute', inset: 0, zIndex: 24, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', animation: 'brUp var(--dur-slow) var(--ease-out) both' }}>
    <StatusBar />
    <div style={{ padding: '6px 16px 10px', display: 'flex', alignItems: 'center', gap: 10 }}>
      <IconButton icon="x" label="Discard" size="sm" onClick={onClose} />
      <div style={{ flex: 1, textAlign: 'center', font: 'var(--type-label)', fontSize: 16, color: 'var(--text-heading)' }}>New post</div>
      <Button size="sm" icon="send" disabled={!can} onClick={post}>Post</Button>
    </div>
    <div style={{ flex: 1, minWidth: 0, overflowY: 'auto', overflowX: 'hidden', padding: '8px 20px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Avatar name={D.me.name} size={40} />
        <div style={{ minWidth: 0 }}>
          <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>{D.me.name}</div>
          <button onClick={() => setAudOpen(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 4, height: 30, padding: '0 10px 0 8px', borderRadius: 99, border: 0, background: 'var(--moss-50)', boxShadow: 'inset 0 0 0 1.5px var(--moss-200)', font: 'var(--fw-semibold) 13px/1 var(--font-body)', color: 'var(--moss-800)', cursor: 'pointer', maxWidth: 220 }}>
            <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--moss-600)', color: 'var(--paper-50)', display: 'grid', placeItems: 'center', flex: 'none' }}><BrIcon name={audience === 'Everyone' ? 'globe' : audience === 'Friends' ? 'users' : 'lock'} size={12} /></span>
            <span style={{ whiteSpace: 'nowrap', flex: 'none' }}>{audience.length > 18 ? audience.slice(0, 17) + '…' : audience}</span><BrIcon name="chevron-down" size={14} />
          </button>
        </div>
      </div>
      <textarea ref={taRef} value={text} onChange={(e) => { setText(e.target.value.slice(0, 500)); e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }} placeholder={placeholder} rows={3}
        style={{ width: '100%', boxSizing: 'border-box', marginTop: 14, border: 0, outline: 'none', boxShadow: 'none', resize: 'none', background: 'transparent', font: 'var(--fw-regular) 19px/1.45 var(--font-body)', color: 'var(--text-heading)', minHeight: 84 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }}>
        {quote && <div style={{ padding: 14, borderRadius: 'var(--radius-md)', background: 'var(--surface-sunken)', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Eyebrow>Passage</Eyebrow><button aria-label="Remove passage" onClick={() => setQuote(null)} style={{ border: 0, background: 'transparent', padding: 2, cursor: 'pointer', color: 'var(--bark-500)', display: 'flex' }}><BrIcon name="x" size={16} /></button></div>
          <textarea value={quote.text} onChange={(e) => setQuote({ ...quote, text: e.target.value })} placeholder="Type or paste the line…" rows={3} style={{ width: '100%', boxSizing: 'border-box', border: 0, outline: 'none', boxShadow: 'none', resize: 'none', background: 'transparent', font: 'var(--fw-regular) 18px/1.35 var(--font-display)', color: 'var(--text-heading)' }} />
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ font: 'var(--fw-medium) 12px/1 var(--font-mono)', color: 'var(--text-muted)' }}>Page</span><input value={quote.page} onChange={(e) => setQuote({ ...quote, page: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="—" style={{ width: 64, height: 32, padding: '0 10px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-default)', background: 'var(--surface-card)', font: 'var(--fw-medium) 13px/1 var(--font-mono)', outline: 'none' }} />
            <button onClick={() => {}} style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, border: 0, background: 'transparent', color: 'var(--text-link)', font: 'var(--type-label)', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}><BrIcon name="scan-text" size={16} />Scan page</button></div>
        </div>}
        {photos.length > 0 && <PhotoGrid photos={photos} onRemove={(i) => setPhotos(photos.filter((_, j) => j !== i))} />}
        {poll && <div style={{ padding: 14, borderRadius: 'var(--radius-md)', background: 'var(--surface-sunken)', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Eyebrow>Poll</Eyebrow><button aria-label="Remove poll" onClick={() => setPoll(null)} style={{ border: 0, background: 'transparent', padding: 2, cursor: 'pointer', color: 'var(--bark-500)', display: 'flex' }}><BrIcon name="x" size={16} /></button></div>
          {poll.map((o, i) => <input key={i} value={o} onChange={(e) => setPoll(poll.map((x, j) => j === i ? e.target.value.slice(0, 40) : x))} placeholder={'Option ' + (i + 1)} style={{ height: 42, padding: '0 14px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-default)', background: 'var(--surface-card)', font: 'var(--type-body-sm)', fontSize: 15, outline: 'none', minWidth: 0 }} />)}
          {poll.length < 4 && <button onClick={() => setPoll([...poll, ''])} style={{ justifySelf: 'start', display: 'flex', alignItems: 'center', gap: 6, border: 0, background: 'transparent', color: 'var(--text-link)', font: 'var(--type-label)', fontSize: 13, cursor: 'pointer', padding: '4px 0', whiteSpace: 'nowrap' }}><BrIcon name="plus" size={15} />Add option</button>}
        </div>}
        {spoiler && <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--berry-100)', color: 'var(--berry-700)', font: 'var(--type-body-sm)', fontSize: 13 }}><BrIcon name="eye-off" size={15} /><span style={{ flex: 1 }}>Marked as a spoiler. Readers tap to reveal it.</span><button onClick={() => setSpoiler(false)} aria-label="Remove spoiler" style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', display: 'flex', padding: 2 }}><BrIcon name="x" size={15} /></button></div>}
        {book && <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6 }}><BookChip book={book} rating={rating} onRate={setRating} onRemove={() => { setBook(null); setRating(0); }} />{!quote && <div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', paddingLeft: 4 }}>Tap the stars to add a rating (optional)</div>}</div>}
      </div>
    </div>
    <div style={{ background: 'var(--surface-card)', boxShadow: '0 -1px 0 var(--border-subtle), 0 -8px 24px rgba(47,40,33,.06)', padding: '12px 0 30px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px 10px' }}>
        <span style={{ font: 'var(--type-eyebrow)', letterSpacing: 'var(--tracking-wide)', textTransform: 'uppercase', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Add to your post</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, font: 'var(--fw-medium) 12px/1 var(--font-mono)', color: text.length > 450 ? 'var(--clay-500)' : 'var(--text-subtle)' }}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="var(--paper-200)" strokeWidth="2.5" /><circle cx="9" cy="9" r="7" fill="none" stroke={text.length > 450 ? 'var(--clay-500)' : 'var(--moss-500)'} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={44} strokeDashoffset={44 - 44 * text.length / 500} transform="rotate(-90 9 9)" style={{ transition: 'stroke-dashoffset var(--dur-fast) var(--ease-out)' }} /></svg>
          {500 - text.length}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '0 20px 4px', scrollbarWidth: 'none' }}>
        {[['photo', 'image-plus', 'Photo', photos.length > 0, addPhoto, photos.length >= 4, 'slate', photos.length ? photos.length + '/4' : null],
          ['book', 'book-plus', 'Book', !!book, () => setPicker(true), false, 'moss'],
          ['quote', 'quote', 'Passage', !!quote, () => setQuote(quote || { text: '', page: '' }), false, 'clay'],
          ['poll', 'bar-chart-3', 'Poll', !!poll, () => setPoll(poll || ['', '']), false, 'ochre'],
          ['spoiler', 'eye-off', 'Spoiler', spoiler, () => setSpoiler(!spoiler), false, 'berry']].map(([k, ic, l, on, fn, dis, tone, extra]) => {
          const fg = { slate: 'var(--slate-700)', moss: 'var(--moss-700)', clay: 'var(--clay-600)', ochre: 'var(--ochre-600)', berry: 'var(--berry-700)' }[tone];
          const tint = { slate: 'var(--slate-100)', moss: 'var(--moss-50)', clay: 'var(--clay-50)', ochre: 'var(--ochre-50)', berry: 'var(--berry-100)' }[tone];
          const solid = { slate: 'var(--slate-500)', moss: 'var(--moss-600)', clay: 'var(--clay-500)', ochre: 'var(--ochre-400)', berry: 'var(--berry-500)' }[tone];
          return <button key={k} onClick={fn} disabled={dis} aria-pressed={on} style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 14px 0 6px', borderRadius: 99, cursor: dis ? 'not-allowed' : 'pointer', opacity: dis ? .5 : 1,
            border: '1.5px solid ' + (on ? solid : 'var(--border-default)'), background: on ? tint : 'var(--surface-page)', color: 'var(--text-heading)', font: 'var(--fw-semibold) 14px/1 var(--font-body)', transition: 'background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out)' }}>
            <span style={{ width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center', background: on ? solid : tint, color: on ? 'var(--paper-50)' : fg, transition: 'background var(--dur-fast) var(--ease-out)' }}><BrIcon name={on && k !== 'photo' ? 'check' : ic} size={16} /></span>
            {l}{extra && <span style={{ font: 'var(--fw-medium) 11px/1 var(--font-mono)', color: fg }}>{extra}</span>}
          </button>; })}
      </div>
    </div>
    {audOpen && <div onClick={() => setAudOpen(false)} style={{ position: 'absolute', inset: 0, zIndex: 3, background: 'var(--surface-overlay)', display: 'flex', alignItems: 'flex-end', animation: 'brFade var(--dur-base) var(--ease-out) both' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', background: 'var(--surface-page)', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0', padding: '10px 20px 34px', animation: 'brUp var(--dur-slow) var(--ease-out) both' }}>
        <div style={{ width: 40, height: 5, borderRadius: 99, background: 'var(--paper-300)', margin: '0 auto 12px' }} />
        <h2 style={{ margin: '0 0 12px', font: 'var(--type-h2)', color: 'var(--text-heading)' }}>Who can see this?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8 }}>
          {[['Everyone', 'globe', 'Anyone on Bookbinding'], ['Friends', 'users', 'Only people you follow back'], ...groups.map((g) => [g.name, 'lock', 'Members of this group · ' + g.size])].map(([o, ic, d]) => { const on = audience === o; return <button key={o} onClick={() => { setAudience(o); setAudOpen(false); }} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 'var(--radius-lg)', cursor: 'pointer', textAlign: 'left', border: '1.5px solid ' + (on ? 'var(--moss-600)' : 'transparent'), background: on ? 'var(--moss-50)' : 'var(--surface-card)', boxShadow: on ? 'none' : 'var(--shadow-xs)' }}>
            <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', display: 'grid', placeItems: 'center', background: on ? 'var(--moss-600)' : 'var(--surface-sunken)', color: on ? 'var(--paper-50)' : 'var(--bark-700)' }}><BrIcon name={ic} size={18} /></span>
            <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', font: 'var(--type-label)', fontSize: 15, color: 'var(--text-heading)' }}>{o}</span><span style={{ display: 'block', font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)' }}>{d}</span></span>
            {on && <BrIcon name="check" size={18} color="var(--moss-600)" />}
          </button>; })}
        </div>
      </div>
    </div>}
    {picker && <div onClick={() => setPicker(false)} style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'var(--surface-overlay)', display: 'flex', alignItems: 'flex-end', animation: 'brFade var(--dur-base) var(--ease-out) both' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxHeight: '78%', display: 'flex', flexDirection: 'column', background: 'var(--surface-page)', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0', padding: '10px 20px 30px', animation: 'brUp var(--dur-slow) var(--ease-out) both' }}>
        <div style={{ width: 40, height: 5, borderRadius: 99, background: 'var(--paper-300)', margin: '0 auto 12px' }} />
        <h2 style={{ margin: '0 0 12px', font: 'var(--type-h2)', color: 'var(--text-heading)' }}>Tag a book</h2>
        <Input icon="search" placeholder="Search your library or any book" value={q} onChange={(e) => setQ(e.target.value)} />
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', marginTop: 12, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6, alignContent: 'start' }}>
          {pool.map((b, i) => <button key={b.title} onClick={() => { setBook(b); setPicker(false); }} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 8, borderRadius: 'var(--radius-md)', border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left' }}>
            {(() => { const { BookCover } = window.BookbindingDesignSystem_bb270b; return <BookCover isbn={b.isbn} title={b.title} tone={b.tone} width={36} />; })()}
            <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', font: 'var(--type-label)', color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</span><span style={{ display: 'block', font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)' }}>{i === 0 && !q ? 'Currently reading' : b.author}</span></span>
          </button>)}
        </div>
      </div>
    </div>}
  </div>;
}
Object.assign(window, { Composer, PostBody, PhotoGrid, BookChip, Poll, Stars });
