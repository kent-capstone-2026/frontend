function Verified({ size = 15, tone }) {
  const V = window.BookbindingDesignSystem_bb270b.VerifiedMark;
  if (V) return <V size={size} tone={tone} />;
  return <span title="Verified" style={{ display: 'inline-grid', placeItems: 'center', width: size, height: size, borderRadius: '6px 2px 6px 2px', background: tone === 'ochre' ? 'var(--ochre-400)' : 'var(--moss-600)', color: 'var(--paper-50)', flex: 'none' }}><BrIcon name="check" size={size * .68} /></span>;
}
function pageById(id) { return window.BR_DATA.pages.find((p) => p.id === id); }
function PageName({ page, size = 15, onClick }) {
  return <span onClick={onClick} style={{ display: 'block', minWidth: 0, font: 'var(--type-label)', fontSize: size, lineHeight: 1.3, color: 'var(--text-heading)', overflowWrap: 'anywhere', textWrap: 'pretty', cursor: onClick ? 'pointer' : undefined }}>
    {page.name}<span style={{ display: 'inline-flex', verticalAlign: '-0.12em', marginLeft: 5 }}><Verified size={Math.round(size * .95)} tone={page.kind === 'store' ? 'ochre' : 'moss'} /></span>
  </span>;
}
function PageAvatar({ page, size = 44 }) {
  const { Avatar } = window.BookbindingDesignSystem_bb270b;
  return <Avatar name={page.name} tone={page.tone} size={size} shape={page.kind === 'store' ? 'leaf' : 'circle'} />;
}
function PrivacyBadge({ privacy }) {
  const { Badge } = window.BookbindingDesignSystem_bb270b;
  return privacy === 'private' ? <Badge tone="neutral" icon="lock">Private</Badge> : <Badge tone="moss" icon="globe">Public</Badge>;
}
function JoinButton({ group, status, onJoin, size = 'sm' }) {
  const { Button } = window.BookbindingDesignSystem_bb270b;
  if (status === 'joined') return <Button size={size} variant="ghost" icon="check">Joined</Button>;
  if (status === 'requested') return <Button size={size} variant="ghost" icon="clock">Requested</Button>;
  return <Button size={size} variant={group.privacy === 'private' ? 'outline' : 'primary'} icon={group.privacy === 'private' ? 'lock' : undefined} onClick={(e) => { e.stopPropagation(); onJoin(group); }}>{group.privacy === 'private' ? 'Request' : 'Join'}</Button>;
}
function GroupThumb({ g, size = 44 }) {
  const { BookCover } = window.BookbindingDesignSystem_bb270b;
  if (g.isbn || (g.read && g.read.isbn)) return <BookCover isbn={g.isbn || g.read.isbn} title={g.title || (g.read && g.read.title)} tone={g.tone || (g.read && g.read.tone)} width={size} />;
  return <span style={{ width: size, aspectRatio: '2/3', flex: 'none', borderRadius: 'var(--radius-cover)', background: 'var(--texture-grain), var(--' + (g.tone || 'moss') + '-' + ((g.tone || 'moss') === 'ochre' ? '300' : '500') + ')', display: 'grid', placeItems: 'center', color: 'var(--paper-50)', boxShadow: 'var(--shadow-cover)' }}><BrIcon name={g.title === 'Trivia' ? 'brain' : 'users'} size={size * .4} /></span>;
}
function PageScreen({ page, onClose, following, onFollow, membership, onJoin }) {
  const { Button, IconButton, Tabs, Badge, BookCover } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [tab, setTab] = React.useState('posts');
  const [going, setGoing] = React.useState([]);
  const isF = following.includes(page.id);
  const posts = D.pageFeed.filter((p) => p.page === page.id);
  const banners = { moss: 'var(--moss-600)', ochre: 'var(--ochre-300)', berry: 'var(--berry-500)', slate: 'var(--slate-500)' };
  return <div style={{ position: 'absolute', inset: 0, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', zIndex: 21, animation: 'brSlide var(--dur-base) var(--ease-out) both' }}>
    <div style={{ position: 'relative', height: 150, flex: 'none', background: 'var(--texture-grain), ' + banners[page.banner] }}>
      <StatusBar dark={page.banner !== 'ochre'} />
      <div style={{ position: 'absolute', top: 56, left: 20, right: 20, display: 'flex', justifyContent: 'space-between' }}>
        <IconButton icon="arrow-left" label="Back" size="sm" variant="glass" onClick={onClose} />
        <div style={{ display: 'flex', gap: 8 }}><IconButton icon="share-2" label="Share" size="sm" variant="glass" /><IconButton icon="more-horizontal" label="More" size="sm" variant="glass" /></div>
      </div>
    </div>
    <div style={{ flex: 1, minWidth: 0, overflowY: 'auto', overflowX: 'hidden', padding: '0 20px 30px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, marginTop: -36 }}>
        <span style={{ borderRadius: page.kind === 'store' ? '28px 8px 28px 8px' : '50%', boxShadow: '0 0 0 4px var(--surface-page)' }}><PageAvatar page={page} size={80} /></span>
        <div style={{ display: 'flex', gap: 8, paddingBottom: 4 }}>
          <IconButton icon="message-circle" label="Message" size="sm" />
          <Button size="sm" variant={isF ? 'outline' : 'primary'} icon={isF ? 'check' : 'plus'} onClick={() => onFollow(page)}>{isF ? 'Following' : 'Follow'}</Button>
        </div>
      </div>
      <div style={{ marginTop: 12 }}><PageName page={page} size={24} /></div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', marginTop: 4, font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><BrIcon name={page.kind === 'store' ? 'store' : 'feather'} size={14} />{page.kind === 'store' ? 'Verified bookstore · ' + page.place : page.place}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{(page.followers + (isF ? 1 : 0)).toLocaleString()} followers</span>
      </div>
      <p style={{ font: 'var(--type-body)', fontSize: 15, color: 'var(--text-body)', margin: '12px 0 0', textWrap: 'pretty' }}>{page.bio}</p>
      <Tabs variant="underline" fullWidth value={tab} onChange={setTab} style={{ marginTop: 18 }} items={[{ value: 'posts', label: 'Posts' }, { value: 'events', label: 'Events', count: page.events.length }, { value: 'groups', label: 'Groups', count: page.groups.length }, { value: 'shelf', label: page.kind === 'store' ? 'Picks' : 'Books' }]} />
      <div style={{ paddingTop: 16 }}>
        {tab === 'posts' && (posts.length ? <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }}>{posts.map((p) => <FeedItem key={p.id} item={p} onWant={() => {}} saved={[]} />)}</div> : <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)', textAlign: 'center', padding: 24 }}>No posts this week. Check Events for what's coming up.</div>)}
        {tab === 'events' && <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>{page.events.map((e) => { const on = going.includes(e.id); return <EventCard key={e.id} e={e} on={on} onToggle={() => setGoing(on ? going.filter((x) => x !== e.id) : [...going, e.id])} />; })}</div>}
        {tab === 'groups' && <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>{page.groups.map((g) => <div key={g.name} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
          <GroupThumb g={g} />
          <div style={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 3 }}>
            <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>{g.name}</div>
            <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', textWrap: 'pretty' }}>{g.blurb}</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 2 }}><PrivacyBadge privacy={g.privacy} /><span style={{ font: 'var(--fw-medium) 11px/1 var(--font-mono)', color: 'var(--text-subtle)' }}>{g.size.toLocaleString()} members</span></div>
          </div>
          <JoinButton group={g} status={membership[g.name]} onJoin={onJoin} />
        </div>)}</div>}
        {tab === 'shelf' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: '20px 14px' }}>{page.shelf.map((b) => <div key={b.title} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6 }}><BookTile book={b} width={140} sub={b.note} /><Button size="sm" variant="outline" icon="shopping-bag" onClick={() => openBook(b)}>Get it</Button></div>)}</div>}
      </div>
    </div>
  </div>;
}
function EventCard({ e, on, onToggle, compact }) {
  const { Button } = window.BookbindingDesignSystem_bb270b;
  const [mon, day] = e.when.includes('·') ? [e.when.split('·')[0].trim(), e.when.split('·')[1].trim()] : [e.when, ''];
  return <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: compact ? 12 : 14, borderRadius: 'var(--radius-lg)', background: compact ? 'var(--surface-sunken)' : 'var(--surface-card)', boxShadow: compact ? 'none' : 'var(--shadow-sm)' }}>
    <div style={{ width: 52, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', overflow: 'hidden', textAlign: 'center', background: 'var(--surface-card)', boxShadow: 'inset 0 0 0 1.5px var(--border-default)' }}>
      <div style={{ background: 'var(--clay-500)', color: 'var(--paper-50)', font: 'var(--fw-medium) 10px/18px var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.06em' }}>{mon}</div>
      <div style={{ font: 'var(--fw-medium) 11px/26px var(--font-mono)', color: 'var(--text-heading)' }}>{day}</div>
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>{e.title}</div>
      <div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)' }}>{e.where} · {(e.going + (on ? 1 : 0)).toLocaleString()} going</div>
    </div>
    <Button size="sm" variant={on ? 'ghost' : 'outline'} icon={on ? 'check' : 'calendar-plus'} onClick={onToggle}>{on ? 'Going' : 'RSVP'}</Button>
  </div>;
}
Object.assign(window, { Verified, pageById, PageName, PageAvatar, PrivacyBadge, JoinButton, GroupThumb, PageScreen, EventCard });
