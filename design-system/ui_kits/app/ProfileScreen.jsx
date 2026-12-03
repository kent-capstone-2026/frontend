const BR_BANNERS = { moss: 'var(--moss-600)', clay: 'var(--clay-500)', ochre: 'var(--ochre-300)', slate: 'var(--slate-500)', berry: 'var(--berry-500)', bark: 'var(--bark-800)' };
const BR_TITLES = ['Night owl', 'Classics devotee', 'Trivia champ', 'Shelf builder', 'Nature nerd'];
function ProfilePage({ children, title, onBack, right }) {
  const { IconButton } = window.BookbindingDesignSystem_bb270b;
  return <div style={{ position: 'absolute', inset: 0, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', zIndex: 19, animation: 'brSlide var(--dur-base) var(--ease-out) both' }}>
    <StatusBar />
    <div style={{ padding: '6px 20px 0', display: 'flex', alignItems: 'center', gap: 12, minHeight: 42 }}>
      <IconButton icon="arrow-left" label="Back" size="sm" onClick={onBack} />
      <div style={{ flex: 1, font: 'var(--type-label)', fontSize: 16, color: 'var(--text-heading)', textAlign: 'center' }}>{title}</div>
      <div style={{ minWidth: 36, display: 'flex', justifyContent: 'flex-end' }}>{right}</div>
    </div>
    <div style={{ flex: 1, minWidth: 0, overflowY: 'auto', overflowX: 'hidden', padding: '16px 20px 40px' }}>{children}</div>
  </div>;
}
function SettingsGroup({ title, children }) {
  return <div style={{ marginTop: 22 }}>
    {title && <Eyebrow style={{ margin: '0 0 8px 4px' }}>{title}</Eyebrow>}
    <div style={{ background: 'var(--surface-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>{children}</div>
  </div>;
}
function SettingsRow({ icon, label, value, onClick, danger, children, last }) {
  return <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 52, padding: '8px 16px', cursor: onClick ? 'pointer' : 'default', borderBottom: last ? 0 : '1px solid var(--border-subtle)' }}>
    {icon && <span style={{ width: 32, height: 32, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', display: 'grid', placeItems: 'center', background: danger ? 'var(--danger-bg)' : 'var(--surface-sunken)', color: danger ? 'var(--danger)' : 'var(--bark-700)' }}><BrIcon name={icon} size={17} /></span>}
    <span style={{ flex: 1, minWidth: 0, font: 'var(--type-body)', fontSize: 15, color: danger ? 'var(--danger)' : 'var(--text-heading)' }}>{label}</span>
    {children}
    {value && <span style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{value}</span>}
    {onClick && !danger && <BrIcon name="chevron-right" size={18} color="var(--bark-300)" />}
  </div>;
}
function ProfileScreen({ profile, setProfile, appearance, setAppearance, books, played, onClose, myPosts = [], comments = {} }) {
  const { Avatar, Badge, Button, BookCover, ProgressBar, Tag } = window.BookbindingDesignSystem_bb270b;
  const [view, setView] = React.useState('main');
  const [ptab, setPtab] = React.useState('posts');
  const D0 = window.BR_DATA;
  const allPosts = [...myPosts, ...D0.feed, ...D0.pageFeed];
  const myComments = [];
  Object.entries(comments).forEach(([pid, list]) => { const post = allPosts.find((x) => String(x.id) === pid); if (!post) return; list.forEach((cm) => { if (cm.who === D0.me.name) myComments.push({ cm, post }); (cm.replies || []).forEach((r) => { if (r.who === D0.me.name) myComments.push({ cm: r, post, parent: cm }); }); }); });
  const pinned = books.filter((b) => profile.pinned.includes(b.title));
  if (view === 'edit') return <EditLook profile={profile} setProfile={setProfile} books={books} onBack={() => setView('main')} />;
  if (view === 'appearance') return <AppearanceSettings appearance={appearance} setAppearance={setAppearance} onBack={() => setView('main')} />;
  if (view === 'account') return <AccountSettings profile={profile} onBack={() => setView('main')} />;
  if (view === 'notifications') return <NotificationSettings onBack={() => setView('main')} />;
  if (view === 'privacy') return <PrivacySettings onBack={() => setView('main')} />;
  const bannerDark = profile.banner !== 'ochre';
  return <ProfilePage title="Profile" onBack={onClose} right={<Button size="sm" variant="ghost" onClick={() => setView('edit')}>Edit</Button>}>
    <div className="pcard" style={{ borderRadius: 'var(--radius-leaf)', overflow: 'hidden', background: 'var(--surface-card)', boxShadow: 'var(--shadow-md)' }}>
      <div style={{ height: 88, background: 'var(--texture-grain), ' + BR_BANNERS[profile.banner] }} />
      <div style={{ padding: '0 18px 18px', marginTop: -40 }}>
        <div className="pcard-top">
          <Avatar name={profile.name} tone={profile.avatarTone} size={84} style={{ boxShadow: '0 0 0 4px var(--surface-card)' }} />
          <Badge tone="ochre" variant="solid" icon="award">{profile.title}</Badge>
        </div>
        <div className="pcard-bigname">{profile.name}</div>
        <div style={{ font: 'var(--fw-medium) 13px/1.4 var(--font-mono)', color: 'var(--text-muted)' }}>@{profile.handle}</div>
        {profile.bio && <div style={{ font: 'var(--type-body)', fontSize: 15, color: 'var(--text-body)', marginTop: 10, textWrap: 'pretty' }}>{profile.bio}</div>}
        <div className="pcard-stats">
          {[[books.length + 1, 'books'], [played ? 6 : 5, 'day streak'], [3, 'groups']].map(([n, l]) => <div key={l} style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--surface-sunken)' }}><div style={{ font: 'var(--fw-regular) 24px/1 var(--font-display)', color: 'var(--text-heading)' }}>{n}</div><div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{l}</div></div>)}
        </div>
      </div>
    </div>
    {pinned.length > 0 && <>
      <SectionHead title="Pinned favourites" action="Change" onAction={() => setView('edit')} style={{ marginTop: 24 }} />
      <div style={{ display: 'flex', gap: 12 }}>{pinned.map((b) => <BookTile key={b.title} book={b} width={96} />)}</div>
    </>}
    <div style={{ marginTop: 22, padding: 16, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
      <ProgressBar value={18} max={30} label="2026 reading goal · 18 of 30" showValue />
    </div>
    <div style={{ marginTop: 26 }}>
      {(() => { const { Tabs } = window.BookbindingDesignSystem_bb270b; return <Tabs variant="underline" fullWidth value={ptab} onChange={setPtab} items={[{ value: 'posts', label: 'Your posts', count: myPosts.length }, { value: 'comments', label: 'Your comments', count: myComments.length }]} />; })()}
      <div style={{ paddingTop: 14 }}>
        {ptab === 'posts' && (myPosts.length ? <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }}>{myPosts.map((it) => <FeedItem key={it.id} item={it} onWant={() => {}} saved={[]} />)}</div>
          : <div style={{ textAlign: 'center', padding: 24, font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>You haven't posted yet.</div>)}
        {ptab === 'comments' && (myComments.length ? <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>{myComments.map(({ cm, post, parent }) => { const pg = post.page ? pageById(post.page) : null; const owner = pg ? pg.name : post.who === D0.me.name ? 'your' : post.who.split(' ')[0] + "'s"; return <div key={cm.id} onClick={() => window.BR_openPost(post, false, cm.id)} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8, padding: 14, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', minWidth: 0 }}><BrIcon name={parent ? 'corner-down-right' : 'message-circle'} size={13} /><span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{parent ? 'Replied to ' + (parent.who === D0.me.name ? 'yourself' : parent.who.split(' ')[0]) + ' on ' : 'Commented on '}{owner === 'your' ? 'your' : owner} post · {cm.time}</span></div>
          <div style={{ font: 'var(--type-body)', fontSize: 15, color: 'var(--text-heading)', overflowWrap: 'anywhere' }}>{cm.text}</div>
          <div style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--surface-sunken)', font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{post.text || post.quote && post.quote.text || (post.book ? post.book.title : 'Post')}</div>
        </div>; })}</div> : <div style={{ textAlign: 'center', padding: 24, font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>No comments yet.</div>)}
      </div>
    </div>

    <SettingsGroup title="Your look">
      <SettingsRow icon="user-round-pen" label="Avatar, banner & bio" onClick={() => setView('edit')} />
      <SettingsRow icon="palette" label="App appearance" value={appearance.accent.charAt(0).toUpperCase() + appearance.accent.slice(1)} onClick={() => setView('appearance')} last />
    </SettingsGroup>
    <SettingsGroup title="Settings">
      <SettingsRow icon="user" label="Account" onClick={() => setView('account')} />
      <SettingsRow icon="bell" label="Notifications" onClick={() => setView('notifications')} />
      <SettingsRow icon="shield" label="Privacy" value="Friends" onClick={() => setView('privacy')} last />
    </SettingsGroup>
    <SettingsGroup>
      <SettingsRow icon="life-buoy" label="Help & feedback" onClick={() => {}} />
      <SettingsRow icon="log-out" label="Sign out" danger onClick={() => {}} last />
    </SettingsGroup>
    <div style={{ textAlign: 'center', marginTop: 18, font: 'var(--fw-medium) 11px/1 var(--font-mono)', color: 'var(--text-subtle)' }}>Bookbinding 2.4.0</div>
  </ProfilePage>;
}
function EditLook({ profile, setProfile, books, onBack }) {
  const { Avatar, Input, Button, BookCover } = window.BookbindingDesignSystem_bb270b;
  const [draft, setDraft] = React.useState(profile);
  const set = (k, v) => setDraft({ ...draft, [k]: v });
  const togglePin = (t) => set('pinned', draft.pinned.includes(t) ? draft.pinned.filter((x) => x !== t) : draft.pinned.length >= 3 ? [...draft.pinned.slice(1), t] : [...draft.pinned, t]);
  const swatch = (on, bg, onClick, key) => <button key={key} onClick={onClick} aria-pressed={on} style={{ width: 40, height: 40, borderRadius: '50%', border: 0, cursor: 'pointer', background: bg, boxShadow: on ? '0 0 0 2px var(--surface-page), 0 0 0 4px var(--bark-900)' : 'inset 0 0 0 1px rgba(0,0,0,.08)', transition: 'box-shadow var(--dur-fast) var(--ease-out)' }} />;
  return <ProfilePage title="Edit profile" onBack={onBack} right={<Button size="sm" onClick={() => { setProfile(draft); onBack(); }}>Save</Button>}>
    <div className="pcard" style={{ borderRadius: 'var(--radius-leaf)', overflow: 'hidden', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ height: 72, background: 'var(--texture-grain), ' + BR_BANNERS[draft.banner], transition: 'background var(--dur-base) var(--ease-out)' }} />
      <div className="pcard-id">
        <Avatar name={draft.name} tone={draft.avatarTone} size={68} style={{ boxShadow: '0 0 0 4px var(--surface-card)' }} />
        <div className="pcard-text"><div className="pcard-name">{draft.name || 'Your name'}</div><div className="pcard-sub">{draft.title} · @{draft.handle}</div></div>
      </div>
    </div>
    <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', margin: '22px 0 10px' }}>Avatar colour</div>
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      {['moss', 'clay', 'ochre', 'slate', 'berry'].map((t) => swatch(draft.avatarTone === t, t === 'ochre' ? 'var(--ochre-200)' : 'var(--' + t + '-' + (t === 'slate' || t === 'berry' ? '300' : '200') + ')', () => set('avatarTone', t), t))}
      <button style={{ height: 40, padding: '0 14px', borderRadius: 99, border: '1.5px dashed var(--border-strong)', background: 'transparent', display: 'flex', alignItems: 'center', gap: 6, font: 'var(--type-label)', fontSize: 13, color: 'var(--text-muted)', cursor: 'pointer' }}><BrIcon name="camera" size={16} />Photo</button>
    </div>
    <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', margin: '22px 0 10px' }}>Banner</div>
    <div style={{ display: 'flex', gap: 12 }}>{Object.entries(BR_BANNERS).map(([k, v]) => swatch(draft.banner === k, 'var(--texture-grain), ' + v, () => set('banner', k), k))}</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, marginTop: 22 }}>
      <Input label="Display name" value={draft.name} onChange={(e) => set('name', e.target.value)} />
      <Input label="Username" icon="at-sign" value={draft.handle} onChange={(e) => set('handle', e.target.value.replace(/\s/g, '').toLowerCase())} />
      <Input label="Bio" value={draft.bio} onChange={(e) => set('bio', e.target.value.slice(0, 90))} hint={(90 - draft.bio.length) + ' characters left'} />
    </div>
    <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', margin: '22px 0 10px' }}>Title shown on your profile</div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{BR_TITLES.map((t) => { const Tag = window.BookbindingDesignSystem_bb270b.Tag; return <Tag key={t} selected={draft.title === t} onClick={() => set('title', t)}>{t}</Tag>; })}</div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '22px 0 10px' }}><span style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>Pinned favourites</span><span style={{ font: 'var(--fw-medium) 12px/1 var(--font-mono)', color: 'var(--text-muted)' }}>{draft.pinned.length}/3</span></div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
      {books.slice(0, 8).map((b) => { const on = draft.pinned.includes(b.title); return <button key={b.title} onClick={() => togglePin(b.title)} aria-pressed={on} style={{ position: 'relative', padding: 0, border: 0, background: 'transparent', cursor: 'pointer', opacity: on ? 1 : .7, transition: 'opacity var(--dur-fast) var(--ease-out)' }}>
        <BookCover isbn={b.isbn} title={b.title} tone={b.tone} width={74} />
        {on && <span style={{ position: 'absolute', top: -6, right: -6, width: 24, height: 24, borderRadius: '50%', background: 'var(--moss-600)', color: 'var(--paper-50)', display: 'grid', placeItems: 'center', boxShadow: '0 0 0 2px var(--surface-page)' }}><BrIcon name="pin" size={13} /></span>}
      </button>; })}
    </div>
  </ProfilePage>;
}
Object.assign(window, { ProfileScreen, ProfilePage, SettingsGroup, SettingsRow });
