function HomeScreen({ saved, onWant, onPlay, played, onOpenLibrary, profile, onOpenProfile }) {
  const { BookCover, Card, Button, Badge, Tag, IconButton, ProgressBar, Avatar } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [taste, setTaste] = React.useState('For you');
  const [idx, setIdx] = React.useState(0);
  const [why, setWhy] = React.useState(false);
  const [hidden, setHidden] = React.useState([]);
  const pool = D.recs.filter((r) => !hidden.includes(r.title) && (taste === 'For you' || r.tags.includes(taste))).sort((a, b) => b.match - a.match);
  const pick = pool.length ? pool[idx % pool.length] : null;
  const rest = pool.filter((r) => r !== pick);
  const r = D.reading;
  const setT = (t) => { setTaste(t); setIdx(0); setWhy(false); };
  const skip = () => { setHidden([...hidden, pick.title]); setWhy(false); };
  const isSaved = pick && saved.includes(pick.title);
  return <div style={{ flex: 1, minWidth: 0, overflowX: 'hidden', overflowY: 'auto', padding: '6px 20px 28px' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--bark-900)' }}>Bookbinding</div>
      <div style={{ display: 'flex', gap: 8 }}><IconButton icon="search" label="Search" size="sm" /><IconButton icon="bell" label="Notifications" size="sm" /><button aria-label="Profile" onClick={onOpenProfile} style={{ padding: 0, border: 0, background: 'transparent', cursor: 'pointer', borderRadius: '50%' }}><Avatar name={profile.name} tone={profile.avatarTone} size={36} /></button></div>
    </div>
    <div onClick={onOpenLibrary} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}>
      <BookCover isbn={r.isbn} title={r.title} tone={r.tone} size="xs" />
      <div style={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><span style={{ font: 'var(--type-label)', color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, flex: 1 }}>{r.title}</span><span style={{ font: 'var(--fw-medium) 12px/1.4 var(--font-mono)', color: 'var(--text-muted)' }}>{r.pct}%</span></div>
        <ProgressBar value={r.pct} size="sm" />
      </div>
      <BrIcon name="chevron-right" size={18} color="var(--bark-400)" />
    </div>

    <Eyebrow style={{ margin: '26px 0 4px', whiteSpace: 'nowrap' }}>Picked for you · today</Eyebrow>
    <h1 style={{ margin: '0 0 12px', font: 'var(--type-h1)', fontSize: 32, color: 'var(--text-heading)' }}>Your next read</h1>
    <div style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '0 -20px 14px', padding: '0 20px 2px', scrollbarWidth: 'none' }}>
      {D.tastes.map((t) => <Tag key={t} selected={taste === t} onClick={() => setT(t)} icon={t === 'For you' ? 'sparkles' : t === 'Nature' ? 'leaf' : undefined}>{t}</Tag>)}
    </div>
    {pick ? <Card key={pick.title} variant="brand" shape="leaf" padding={18} style={{ animation: 'brIn var(--dur-slow) var(--ease-spring) both' }}>
      <div style={{ display: 'flex', gap: 16 }}>
        <BookCover isbn={pick.isbn} title={pick.title} author={pick.author} tone={pick.tone} width={112} onClick={() => openBook(pick)} style={{ cursor: 'pointer', boxShadow: 'var(--shadow-cover), 0 10px 24px rgba(0,0,0,.25)' }} />
        <div style={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 6 }}>
          <Badge tone="ochre" variant="solid" icon="sparkles" style={{ justifySelf: 'start' }}>{pick.match}% match</Badge>
          <div onClick={() => openBook(pick)} style={{ font: 'var(--type-h2)', fontSize: 24, lineHeight: 1.1, marginTop: 4, textWrap: 'balance', cursor: 'pointer' }}>{pick.title}</div>
          <div style={{ font: 'var(--type-body-sm)', color: 'var(--moss-100)' }}>{pick.author}</div>
          {pick.friends.length > 0 && <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--moss-100)' }}><AvatarStack names={pick.friends} size={20} /><span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{pick.friends.length === 1 ? pick.friends[0].split(' ')[0] + ' read this' : pick.friends.length + ' friends read this'}</span></div>}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 16, padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'rgba(0,0,0,.16)', font: 'var(--type-body-sm)' }}>
        <BrIcon name="git-branch" size={16} style={{ marginTop: 2 }} /><span style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>Because</b> {pick.because.charAt(0).toLowerCase() + pick.because.slice(1)}.</span>
      </div>
      {why && <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10, marginTop: 12, animation: 'brIn var(--dur-base) var(--ease-out) both' }}>
        {D.signalLabels.map((l, i) => <div key={l} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', font: 'var(--type-body-sm)', fontSize: 13 }}><span>{l}</span><span style={{ fontFamily: 'var(--font-mono)' }}>{pick.signals[i]}</span></div>
          <div style={{ height: 6, borderRadius: 99, background: 'rgba(0,0,0,.2)' }}><div style={{ width: pick.signals[i] + '%', height: '100%', borderRadius: 99, background: 'var(--ochre-300)' }} /></div>
        </div>)}
      </div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8, marginTop: 16 }}>
        <Button variant={isSaved ? 'outline' : 'highlight'} size="sm" fullWidth icon={isSaved ? 'check' : 'bookmark-plus'} onClick={() => !isSaved && onWant(pick)}>{isSaved ? 'On your list' : 'Want to read'}</Button>
        <Button variant="outline" size="sm" fullWidth icon="shopping-bag" onClick={() => openBook(pick)}>Get it</Button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 10 }}>
        <button onClick={skip} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 0, background: 'transparent', padding: '6px 0', color: 'var(--moss-100)', font: 'var(--type-label)', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}><BrIcon name="thumbs-down" size={15} />Not for me</button>
        <button onClick={() => setWhy(!why)} style={{ display: 'flex', alignItems: 'center', gap: 4, border: 0, background: 'transparent', padding: '6px 0', color: 'var(--moss-100)', font: 'var(--type-label)', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>Why this pick?<BrIcon name={why ? 'chevron-up' : 'chevron-down'} size={14} /></button>
      </div>
    </Card> : <Card variant="sunken"><div style={{ font: 'var(--type-body)', color: 'var(--text-muted)' }}>That's everything for {taste} today. New picks arrive tomorrow morning.</div><div style={{ marginTop: 12 }}><Button size="sm" variant="outline" onClick={() => { setHidden([]); setT('For you'); }}>Show all picks</Button></div></Card>}

    {rest.length > 0 && <>
      <SectionHead title={taste === 'For you' ? 'More picks for you' : 'More ' + taste.toLowerCase()} />
      <Rail>{rest.map((b) => <div key={b.title} onClick={() => { setIdx(pool.indexOf(b)); setWhy(false); }} style={{ cursor: 'pointer' }}><BookTile book={b} sub={b.match + '% match'} /></div>)}</Rail>
    </>}

    <Card variant="clay" padding={16} style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 44, height: 44, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', background: 'rgba(0,0,0,.16)', display: 'grid', placeItems: 'center' }}><BrIcon name="brain" size={22} /></div>
      <div style={{ flex: 1 }}><div style={{ font: 'var(--type-label)', fontSize: 15 }}>{played ? 'Trivia done for today' : "Today's trivia is live"}</div><div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--clay-50)' }}>{played ? "You're climbing the Sunday Readers board" : 'Opening lines & dragons · 3 questions'}</div></div>
      {!played && <Button variant="highlight" size="sm" onClick={onPlay}>Play</Button>}
    </Card>

    <SectionHead title="Popular in your groups" />
    <Rail>{D.groupPopular.map((b) => <BookTile key={b.title} book={b}><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><AvatarStack names={b.readers} size={20} /><span style={{ font: 'var(--fw-medium) 11px/1 var(--font-mono)', color: 'var(--text-muted)' }}>{b.readers.length}</span></div></BookTile>)}</Rail>
  </div>;
}
window.HomeScreen = HomeScreen;
