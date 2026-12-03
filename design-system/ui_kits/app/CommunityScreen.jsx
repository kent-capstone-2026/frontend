function FeedItem({ item, onWant, saved, detail }) {
  const cm = (window.BR_getComments && window.BR_getComments(item.id)) || [];
  const cn = brCount(cm);
  const open = (focus) => !detail && window.BR_openPost && window.BR_openPost(item, focus);
  const top = !detail && cm.length ? [...cm].sort((a, b) => (b.likes || 0) - (a.likes || 0))[0] : null;
  const { Avatar, BookCover, Badge, Button } = window.BookbindingDesignSystem_bb270b;
  const [liked, setLiked] = React.useState(false);
  const [going, setGoing] = React.useState(false);
  const page = item.page ? pageById(item.page) : null;
  const first = page ? page.name : item.who.split(' ')[0];
  const verb = { status: item.group ? 'posted in ' + item.group : item.book ? 'posted about a book' : '', finished: 'finished a book', trivia: 'played daily trivia', scan: 'scanned a shelf', quote: 'shared a passage', event: 'is hosting an event', post: '' }[item.type];
  const ev = page && item.eventId ? page.events.find((e) => e.id === item.eventId) : null;
  return <div style={{ background: 'var(--surface-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', padding: 16, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12, minWidth: 0 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      {page ? <span onClick={() => window.BR_openPage && window.BR_openPage(page.id)} style={{ cursor: 'pointer', display: 'inline-flex' }}><PageAvatar page={page} size={36} /></span> : <Avatar name={item.who} size={36} />}
      <div style={{ flex: 1, minWidth: 0 }}>{page ? <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}><PageName page={page} size={14} onClick={() => window.BR_openPage && window.BR_openPage(page.id)} />{verb && <span style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{verb}</span>}</div> : <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}><b style={{ color: 'var(--text-heading)', fontWeight: 600 }}>{first}</b> {verb}</div>}
        <div style={{ font: 'var(--fw-medium) 11px/1.4 var(--font-mono)', color: 'var(--text-subtle)' }}>{item.time}{item.group && item.type !== 'status' ? ' · ' + item.group : ''}{item.audience === 'Friends' ? ' · Friends' : ''}{page ? ' · ' + (page.kind === 'store' ? 'Bookstore' : 'Author') : ''}</div></div>
      <BrIcon name="more-horizontal" size={18} color="var(--bark-400)" />
    </div>
    {item.type === 'status' && <PostBody item={item} />}
    {(item.type === 'post' || item.type === 'event') && <div style={{ font: 'var(--type-body)', fontSize: 15, color: 'var(--text-body)', textWrap: 'pretty' }}>{item.text}</div>}
    {ev && <EventCard e={ev} on={going} onToggle={() => setGoing(!going)} compact />}
    {item.type === 'finished' && <div style={{ display: 'flex', gap: 14 }}>
      <BookCover isbn={item.book.isbn} title={item.book.title} author={item.book.author} tone={item.book.tone} width={72} onClick={() => openBook(item.book)} style={{ cursor: 'pointer' }} />
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6, alignContent: 'start' }}>
        <div onClick={() => openBook(item.book)} style={{ font: 'var(--type-label)', fontSize: 15, color: 'var(--text-heading)', cursor: 'pointer' }}>{item.book.title}</div>
        <div style={{ display: 'flex', gap: 2 }}>{[1, 2, 3, 4, 5].map((s) => <BrIcon key={s} name="star" size={14} color={s <= item.rating ? 'var(--ochre-400)' : 'var(--paper-300)'} />)}</div>
        <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-body)', textWrap: 'pretty' }}>{item.text}</div>
      </div>
    </div>}
    {item.type === 'quote' && <div style={{ display: 'flex', gap: 14, padding: 14, borderRadius: 'var(--radius-md)', background: 'var(--surface-sunken)' }}>
      <div style={{ flex: 1 }}><div style={{ font: 'var(--fw-regular) 18px/1.35 var(--font-display)', color: 'var(--text-heading)', textWrap: 'pretty' }}>“{item.text}”</div>
        <div style={{ marginTop: 8, font: 'var(--fw-medium) 11px/1.4 var(--font-mono)', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{item.book.title} · {item.book.author}</div></div>
      <BookCover isbn={item.book.isbn} title={item.book.title} tone={item.book.tone} size="xs" onClick={() => openBook(item.book)} style={{ cursor: 'pointer' }} />
    </div>}
    {item.type === 'trivia' && <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14, borderRadius: 'var(--radius-md)', background: 'var(--ochre-50)' }}>
      <div style={{ font: 'var(--fw-regular) 40px/1 var(--font-display)', color: 'var(--moss-600)' }}>{item.score}</div>
      <div style={{ flex: 1 }}><div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>{[0, 1, 2].map((k) => <span key={k} style={{ width: 22, height: 22, borderRadius: 6, background: k < item.correct ? 'var(--moss-500)' : 'var(--clay-300)', display: 'grid', placeItems: 'center', color: 'var(--paper-50)' }}><BrIcon name={k < item.correct ? 'check' : 'x'} size={13} /></span>)}</div>
        <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)' }}>Perfect round on opening lines</div></div>
      <Badge tone="ochre" variant="solid" icon="trophy">1st</Badge>
    </div>}
    {item.type === 'scan' && <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8 }}><div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
      {item.books.map((b, i) => <BookCover key={i} isbn={b.isbn} tone={b.tone} width={48} />)}
      <div style={{ width: 48, aspectRatio: '2/3', borderRadius: 'var(--radius-cover)', background: 'var(--surface-sunken)', display: 'grid', placeItems: 'center', font: 'var(--type-numeral)', fontSize: 14, color: 'var(--text-muted)' }}>+{item.count - item.books.length}</div></div>
      <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)' }}>{item.count} books added to {first}'s library</div>
    </div>}
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, paddingTop: 2 }}>
      <button onClick={() => setLiked(!liked)} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 0, background: 'transparent', padding: 0, cursor: 'pointer', color: liked ? 'var(--clay-500)' : 'var(--text-muted)', font: 'var(--fw-medium) 13px/1 var(--font-mono)' }}>
        <BrIcon name="heart" size={18} style={{ transform: liked ? 'scale(1.15)' : 'none', transition: 'transform var(--dur-base) var(--ease-spring)' }} />{item.likes + (liked ? 1 : 0)}</button>
      <button onClick={() => open(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 0, background: 'transparent', padding: 0, cursor: detail ? 'default' : 'pointer', color: 'var(--text-muted)', font: 'var(--fw-medium) 13px/1 var(--font-mono)' }}><BrIcon name="message-circle" size={18} />{cn}</button>
      {item.book && <span style={{ marginLeft: 'auto' }}><Button size="sm" variant={saved.includes(item.book.title) ? 'ghost' : 'outline'} icon={saved.includes(item.book.title) ? 'check' : 'bookmark-plus'} onClick={() => onWant(item.book)}>{saved.includes(item.book.title) ? 'Saved' : 'Want to read'}</Button></span>}
    </div>
    {top && <div onClick={() => open(false)} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6, paddingTop: 10, borderTop: '1px solid var(--border-subtle)', cursor: 'pointer' }}>
      <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-body)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}><b style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{top.who === window.BR_DATA.me.name ? 'You' : top.who.split(' ')[0]}</b> {top.text}</div>
      {cn > 1 && <div style={{ font: 'var(--type-label)', fontSize: 13, color: 'var(--text-link)' }}>View all {cn} comments</div>}
    </div>}
  </div>;
}
function CommunityScreen({ myPosts, onPost: addPost, onOpenGroup, onWant, saved, section, setSection, groups, onNewGroup, lfg, onOpenLfg, onStopLfg, match, onDismissMatch, membership, onJoin, following, onFollow }) {
  const { Tabs, Card, Button, Badge, BookCover, Avatar, IconButton, ProgressBar } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [copied, setCopied] = React.useState(false);
  const [composer, setComposer] = React.useState(null);
  const mine = (myPosts || []).filter((p) => p.fresh);
  const onPost = (p) => { addPost({ ...p, fresh: true }); setComposer(null); setSection('feed'); };
  const feed = [...mine, D.feed[0], ...D.pageFeed.filter((p) => following.includes(p.page)).slice(0, 1), D.feed[1], D.feed[2], ...D.pageFeed.filter((p) => following.includes(p.page)).slice(1), D.feed[3]];
  const suggested = D.pages.filter((p) => !following.includes(p.id));
  const bigGroups = D.pages.flatMap((p) => p.groups.map((g) => ({ ...g, page: p }))).sort((a, b) => b.size - a.size).slice(0, 3);
  const openPage = (id) => window.BR_openPage && window.BR_openPage(id);
  const matchG = D.match;
  return <div style={{ flex: 1, minWidth: 0, overflowY: 'auto', overflowX: 'hidden', padding: '6px 20px 28px' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <h1 style={{ margin: 0, font: 'var(--type-h1)', color: 'var(--text-heading)' }}>Community</h1>
      <div style={{ display: 'flex', gap: 8 }}><IconButton icon="search" label="Find readers" size="sm" /><IconButton icon="user-plus" label="Invite" size="sm" variant="primary" /></div>
    </div>
    <Tabs fullWidth value={section} onChange={setSection} style={{ margin: '16px 0 18px' }} items={[{ value: 'feed', label: 'Feed' }, { value: 'groups', label: 'Groups' }, { value: 'following', label: 'Following' }, { value: 'friends', label: 'Friends' }]} />

    {composer && <Composer preset={composer} books={window.BR_DATA.library} groups={groups} onPost={onPost} onClose={() => setComposer(null)} />}
    {section === 'feed' && <button aria-label="New post" onClick={() => setComposer('text')} style={{ position: 'absolute', right: 22, bottom: 108, zIndex: 7, width: 56, height: 56, borderRadius: 'var(--radius-leaf)', border: 0, background: 'var(--clay-500)', color: 'var(--paper-50)', boxShadow: 'var(--stamp-clay), var(--shadow-md)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><BrIcon name="pen-line" size={22} /></button>}
    {section === 'feed' && <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }}>
      <div style={{ padding: 12, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>
        <div onClick={() => setComposer('text')} style={{ display: 'flex', gap: 10, alignItems: 'center', cursor: 'text' }}>
          <Avatar name={D.me.name} size={36} />
          <div style={{ flex: 1, minWidth: 0, height: 40, display: 'flex', alignItems: 'center', padding: '0 14px', borderRadius: 99, background: 'var(--surface-sunken)', font: 'var(--type-body-sm)', fontSize: 15, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>What's on your mind?</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 4 }}>
          {[['photo', 'image', 'Photo', 'var(--slate-500)'], ['book', 'book-open', 'Book', 'var(--moss-600)'], ['quote', 'quote', 'Passage', 'var(--clay-500)'], ['poll', 'bar-chart-3', 'Poll', 'var(--ochre-500)']].map(([k, ic, l, col]) => <button key={k} onClick={() => setComposer(k)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 36, border: 0, borderRadius: 'var(--radius-md)', background: 'transparent', cursor: 'pointer', font: 'var(--fw-semibold) 13px/1 var(--font-body)', color: 'var(--text-body)', minWidth: 0 }}><BrIcon name={ic} size={17} color={col} />{l}</button>)}
        </div>
      </div>
      {feed.map((it) => <div key={it.id} style={{ animation: String(it.id).startsWith('m') ? 'brIn var(--dur-slow) var(--ease-spring) both' : undefined }}><FeedItem item={it} onWant={onWant} saved={saved} /></div>)}
    </div>}

    {section === 'groups' && <div>
      {match ? <Card variant="brand" shape="leaf" padding={18} style={{ marginBottom: 18, animation: 'brIn var(--dur-slow) var(--ease-spring) both' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><Eyebrow style={{ color: 'var(--moss-100)' }}>Matched for you</Eyebrow><Badge tone="ochre" variant="solid" icon="sparkles">{matchG.match}% fit</Badge></div>
        <div style={{ display: 'flex', gap: 14, marginTop: 12 }}>
          <BookCover isbn={matchG.read.isbn} title={matchG.read.title} tone={matchG.read.tone} width={56} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ font: 'var(--type-h2)', fontSize: 24 }}>{matchG.name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--moss-100)' }}><BrIcon name="lock" size={13} />Private · {matchG.size} members · reading {matchG.read.title}</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 6, marginTop: 14 }}>{matchG.reasons.map((r) => <div key={r} style={{ display: 'flex', gap: 8, alignItems: 'center', font: 'var(--type-body-sm)' }}><BrIcon name="check" size={15} color="var(--ochre-300)" />{r}</div>)}</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          {membership[matchG.name] === 'requested' ? <Button size="sm" variant="outline" icon="clock">Request sent</Button> : <Button size="sm" variant="highlight" icon="send" onClick={() => onJoin(matchG)}>Request to join</Button>}
          <Button size="sm" variant="ghost" style={{ color: 'var(--paper-50)' }} onClick={onDismissMatch}>Not quite</Button>
        </div>
      </Card> : lfg ? <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 14, marginBottom: 18, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
        <span style={{ position: 'relative', width: 40, height: 40, flex: 'none', borderRadius: '50%', background: 'var(--moss-50)', display: 'grid', placeItems: 'center', color: 'var(--moss-600)' }}><BrIcon name="radar" size={20} /><span style={{ position: 'absolute', inset: -3, borderRadius: '50%', border: '2px solid var(--moss-300)', animation: 'brPulse 1.8s var(--ease-out) infinite' }} /></span>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>Looking for your people…</div><div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{lfg.genres.join(', ')} · {lfg.pace} · {lfg.size}{lfg.notify ? ' · notifications on' : ''}</div></div>
        <Button size="sm" variant="ghost" onClick={onOpenLfg}>Edit</Button>
      </div> : <Card variant="ochre" shape="leaf" padding={18} style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}><div style={{ font: 'var(--type-h2)', fontSize: 22 }}>Looking for a group?</div><div style={{ font: 'var(--type-body-sm)', marginTop: 4, color: 'var(--bark-700)' }}>Tell us how you read. We'll let you know when a group fits your style.</div></div>
          <BrIcon name="radar" size={26} />
        </div>
        <div style={{ marginTop: 14 }}><Button variant="outline" size="sm" icon="sparkles" onClick={onOpenLfg}>Set up matching</Button></div>
      </Card>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><h2 style={{ margin: '0 0 12px', font: 'var(--type-h2)', fontSize: 23, color: 'var(--text-heading)' }}>Your groups</h2><button onClick={onNewGroup} style={{ border: 0, background: 'transparent', padding: 0, color: 'var(--text-link)', font: 'var(--type-label)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}><BrIcon name="plus" size={16} />New</button></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }}>
        {groups.map((g) => <Card key={g.id} interactive padding={14} onClick={() => onOpenGroup(g)} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <GroupThumb g={g} size={52} />
          <div style={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}><span style={{ font: 'var(--type-label)', fontSize: 16, color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.name}</span><BrIcon name={g.privacy === 'private' ? 'lock' : 'globe'} size={13} color="var(--bark-400)" />{g.unread > 0 && <span style={{ minWidth: 18, height: 18, padding: '0 5px', borderRadius: 99, background: 'var(--clay-500)', color: 'var(--paper-50)', font: 'var(--fw-semibold) 10px/18px var(--font-mono)', textAlign: 'center' }}>{g.unread}</span>}</div>
            <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.read ? 'Reading ' + g.read.title : g.blurb || 'No book picked yet'}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><AvatarStack names={g.members.slice(0, 3)} size={20} /><span style={{ font: 'var(--fw-medium) 11px/1 var(--font-mono)', color: 'var(--text-subtle)' }}>{g.size} {g.size === 1 ? 'member' : 'members'}</span></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', justifyItems: 'end', gap: 6 }}>
            <Badge tone={g.rank === 1 ? 'ochre' : 'neutral'} variant={g.rank === 1 ? 'solid' : 'soft'}>#{g.rank}</Badge>
            {g.streak > 0 && <Badge tone="clay" icon="flame">{g.streak}</Badge>}
          </div>
        </Card>)}
      </div>
      <Button fullWidth variant="outline" icon="plus" style={{ marginTop: 14 }} onClick={onNewGroup}>Start a bookworm group</Button>

      <SectionHead title="Big communities" action="See all" onAction={() => setSection('following')} />
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>
        {bigGroups.map((g) => <div key={g.name} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
          <GroupThumb g={g} />
          <div style={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 3 }}>
            <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>{g.name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', minWidth: 0 }}><span>by</span><PageName page={g.page} size={12} onClick={() => openPage(g.page.id)} /></div>
            <div style={{ font: 'var(--fw-medium) 11px/1.4 var(--font-mono)', color: 'var(--text-subtle)' }}>{g.size.toLocaleString()} members · {g.privacy}</div>
          </div>
          <JoinButton group={g} status={membership[g.name]} onJoin={onJoin} />
        </div>)}
      </div>

      <SectionHead title="Discover groups" />
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>
        {D.discover.map((g) => <div key={g.name} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 'var(--radius-lg)', background: 'var(--surface-sunken)' }}>
          <BookCover isbn={g.isbn} title={g.title} tone={g.tone} size="xs" />
          <div style={{ flex: 1, minWidth: 0 }}><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>{g.name}</span><BrIcon name={g.privacy === 'private' ? 'lock' : 'globe'} size={13} color="var(--bark-400)" /></div><div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', textWrap: 'pretty' }}>{g.blurb}</div><div style={{ font: 'var(--fw-medium) 11px/1.6 var(--font-mono)', color: 'var(--text-subtle)' }}>{g.size + (membership[g.name] === 'joined' ? 1 : 0)} members</div></div>
          <JoinButton group={g} status={membership[g.name]} onJoin={onJoin} />
        </div>)}
      </div>
    </div>}

    {section === 'following' && <div>
      <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)', display: 'flex', gap: 8, alignItems: 'center', marginBottom: 14 }}><Verified size={14} /><span>Verified authors and bookstores. Checked by the Bookbinding team.</span></div>
      {D.pages.filter((p) => following.includes(p.id)).length > 0 && <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>
        {D.pages.filter((p) => following.includes(p.id)).map((p) => <div key={p.id} onClick={() => openPage(p.id)} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}>
          <PageAvatar page={p} size={48} />
          <div style={{ flex: 1, minWidth: 0 }}><PageName page={p} /><div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.kind === 'store' ? p.place : p.place}</div>
            <div style={{ font: 'var(--fw-medium) 11px/1.6 var(--font-mono)', color: 'var(--clay-500)' }}>{p.events.length} upcoming {p.events.length === 1 ? 'event' : 'events'}</div></div>
          <BrIcon name="chevron-right" size={18} color="var(--bark-300)" />
        </div>)}
      </div>}
      {['store', 'author'].map((kind) => { const list = suggested.filter((p) => p.kind === kind); return list.length ? <div key={kind}>
        <SectionHead title={kind === 'store' ? 'Bookstores near you' : 'Authors you might like'} />
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>{list.map((p) => <div key={p.id} onClick={() => openPage(p.id)} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 'var(--radius-lg)', background: 'var(--surface-sunken)', cursor: 'pointer' }}>
          <PageAvatar page={p} size={48} />
          <div style={{ flex: 1, minWidth: 0 }}><PageName page={p} /><div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.place}</div><div style={{ font: 'var(--fw-medium) 11px/1.6 var(--font-mono)', color: 'var(--text-subtle)' }}>{p.followers.toLocaleString()} followers</div></div>
          <span style={{ flex: 'none' }}><Button size="sm" icon="plus" onClick={(e) => { e.stopPropagation(); onFollow(p); }}>Follow</Button></span>
        </div>)}</div>
      </div> : null; })}
      <Card variant="sunken" padding={16} style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
        <BrIcon name="badge-check" size={22} color="var(--moss-600)" />
        <div style={{ flex: 1 }}><div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>Author or bookseller?</div><div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)' }}>Apply for verification to run a community page.</div></div>
        <Button size="sm" variant="outline">Apply</Button>
      </Card>
    </div>}

    {section === 'friends' && <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>
        {D.friends.map((f) => <div key={f.name} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
          <Avatar name={f.name} size={44} />
          <div style={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, minWidth: 0 }}><span style={{ font: 'var(--type-label)', fontSize: 15, color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{f.name}</span><span style={{ font: 'var(--fw-medium) 11px/1.4 var(--font-mono)', color: 'var(--text-subtle)', whiteSpace: 'nowrap', flex: 'none' }}>{f.books} books</span></div>
            <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Reading {f.reading}</div>
            <ProgressBar value={f.pct} size="sm" tone="clay" />
          </div>
          <BookCover isbn={f.isbn} title={f.reading} tone={f.tone} size="xs" />
        </div>)}
      </div>
      <Card variant="ochre" shape="leaf" padding={18} style={{ marginTop: 18 }}>
        <div style={{ font: 'var(--type-h2)', fontSize: 22 }}>Reading is better with friends</div>
        <div style={{ font: 'var(--type-body-sm)', marginTop: 4, color: 'var(--bark-700)' }}>Share your code. When they join, you both get a free trivia streak freeze.</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 14 }}>
          <span style={{ flex: 1, minWidth: 0, height: 44, display: 'flex', alignItems: 'center', padding: '0 14px', borderRadius: 'var(--radius-md)', background: 'var(--surface-card)', font: 'var(--fw-semibold) 16px/1 var(--font-mono)', letterSpacing: '.12em', color: 'var(--bark-900)' }}>SAM-4412</span>
          <Button variant="outline" icon={copied ? 'check' : 'copy'} onClick={() => setCopied(true)}>{copied ? 'Copied' : 'Copy'}</Button>
        </div>
      </Card>
    </div>}
  </div>;
}
window.CommunityScreen = CommunityScreen;
