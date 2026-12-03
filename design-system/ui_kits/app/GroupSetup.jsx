function LfgScreen({ prefs, onSave, onClose }) {
  const { Tag, Switch, Tabs, Button, Input } = window.BookbindingDesignSystem_bb270b;
  const O = window.BR_DATA.lfgOptions;
  const [p, setP] = React.useState(prefs || { genres: ['Nature', 'Literary'], pace: 'Steady', size: 'Small', vibe: ['Competitive trivia'], where: 'Online', city: 'Portland, OR', notify: true });
  const toggle = (k, v) => setP({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] });
  const Label = ({ children, hint }) => <div style={{ margin: '22px 0 10px' }}><div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>{children}</div>{hint && <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)' }}>{hint}</div>}</div>;
  return <ProfilePage title="Looking for a group" onBack={onClose}>
    <div style={{ padding: 18, borderRadius: 'var(--radius-leaf)', background: 'var(--texture-grain), var(--ochre-200)', color: 'var(--bark-900)' }}>
      <div style={{ font: 'var(--type-h2)', fontSize: 22 }}>Find your people</div>
      <div style={{ font: 'var(--type-body-sm)', marginTop: 4, color: 'var(--bark-700)' }}>Tell us how you like to read. We compare it with your library and ping you when a group fits.</div>
    </div>
    <Label hint="Pick as many as you like">What do you want to read?</Label>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{O.genres.map((g) => <Tag key={g} selected={p.genres.includes(g)} onClick={() => toggle('genres', g)}>{g}</Tag>)}</div>
    <Label hint={O.paceHint[p.pace]}>Reading pace</Label>
    <Tabs fullWidth value={p.pace} onChange={(v) => setP({ ...p, pace: v })} items={O.pace} />
    <Label hint={O.sizeHint[p.size] + ' members'}>Group size</Label>
    <Tabs fullWidth value={p.size} onChange={(v) => setP({ ...p, size: v })} items={O.size} />
    <Label>Group vibe</Label>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{O.vibe.map((g) => <Tag key={g} selected={p.vibe.includes(g)} onClick={() => toggle('vibe', g)} icon={g.includes('bookstore') ? 'store' : g.includes('author') ? 'feather' : undefined}>{g}</Tag>)}</div>
    <Label>Where</Label>
    <Tabs fullWidth value={p.where} onChange={(v) => setP({ ...p, where: v })} items={['Online', 'Near me', 'Either']} />
    {p.where !== 'Online' && <Input icon="map-pin" value={p.city} onChange={(e) => setP({ ...p, city: e.target.value })} style={{ marginTop: 10 }} />}
    <div style={{ marginTop: 22, padding: 16, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
      <Switch label="Notify me when we find a match" checked={p.notify} onChange={(v) => setP({ ...p, notify: v })} />
      <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>Groups that are looking for members can see you're open to invites. Your library stays private.</div>
    </div>
    <div style={{ marginTop: 20 }}><Button fullWidth size="lg" icon="radar" disabled={!p.genres.length} onClick={() => onSave(p)}>{prefs ? 'Update matching' : 'Start looking'}</Button></div>
  </ProfilePage>;
}
function GroupConfig({ group, onSave, onClose }) {
  const { Input, Switch, Select, Button, Tag, Avatar } = window.BookbindingDesignSystem_bb270b;
  const isNew = !group;
  const [g, setG] = React.useState(group || { id: 'g' + Date.now(), name: '', blurb: '', privacy: 'public', allowRequests: true, topics: [], trivia: true, limit: '50', members: [window.BR_DATA.me.name], size: 1, streak: 0, rank: 1, unread: 0, read: null });
  const [reqs, setReqs] = React.useState(window.BR_DATA.requests.map((r) => ({ ...r, state: 'pending' })));
  const set = (k, v) => setG({ ...g, [k]: v });
  const opt = (id, icon, title, desc) => { const on = g.privacy === id; return <button key={id} onClick={() => set('privacy', id)} aria-pressed={on} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', textAlign: 'left', padding: 14, borderRadius: 'var(--radius-lg)', cursor: 'pointer', border: '1.5px solid ' + (on ? 'var(--bark-900)' : 'var(--border-default)'), background: on ? 'var(--surface-card)' : 'transparent', boxShadow: on ? 'var(--stamp-ink)' : 'none', marginBottom: on ? 3 : 0 }}>
    <span style={{ width: 36, height: 36, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', display: 'grid', placeItems: 'center', background: on ? 'var(--moss-600)' : 'var(--surface-sunken)', color: on ? 'var(--paper-50)' : 'var(--bark-700)' }}><BrIcon name={icon} size={18} /></span>
    <span style={{ flex: 1 }}><span style={{ display: 'block', font: 'var(--type-label)', fontSize: 15, color: 'var(--text-heading)' }}>{title}</span><span style={{ display: 'block', font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</span></span>
  </button>; };
  const O = window.BR_DATA.lfgOptions;
  return <ProfilePage title={isNew ? 'New group' : 'Group settings'} onBack={onClose} right={<Button size="sm" disabled={!g.name.trim()} onClick={() => onSave(g)}>{isNew ? 'Create' : 'Save'}</Button>}>
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14 }}>
      <Input label="Group name" placeholder="e.g. Tuesday Night Classics" value={g.name} onChange={(e) => set('name', e.target.value)} />
      <Input label="What's it about?" placeholder="One line for people browsing" value={g.blurb || ''} onChange={(e) => set('blurb', e.target.value.slice(0, 80))} hint={80 - (g.blurb || '').length + ' characters left'} />
    </div>
    <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', margin: '22px 0 10px' }}>Who can join</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>
      {opt('public', 'globe', 'Public', 'Anyone can find the group and join straight away.')}
      {opt('private', 'lock', 'Private', 'Anyone can find it, but people ask to join and you approve them.')}
    </div>
    {g.privacy === 'private' && <div style={{ marginTop: 12, padding: '4px 16px', borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
      <Switch label="Accept join requests" checked={g.allowRequests} onChange={(v) => set('allowRequests', v)} style={{ minHeight: 48 }} />
      <div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', paddingBottom: 12, marginTop: -4 }}>{g.allowRequests ? 'Requests land here for you to approve.' : 'Invite link only. Nobody can request to join.'}</div>
    </div>}
    {!isNew && g.privacy === 'private' && g.allowRequests && <>
      <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', margin: '22px 0 10px' }}>Join requests · {reqs.filter((r) => r.state === 'pending').length}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8 }}>{reqs.map((r, i) => <div key={r.name} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 10, borderRadius: 'var(--radius-lg)', background: 'var(--surface-sunken)' }}>
        <Avatar name={r.name} size={36} />
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>{r.name}</div><div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)' }}>{r.note}</div></div>
        {r.state === 'pending' ? <div style={{ display: 'flex', gap: 6 }}><Button size="sm" variant="ghost" onClick={() => setReqs(reqs.map((x, j) => j === i ? { ...x, state: 'declined' } : x))}>Decline</Button><Button size="sm" onClick={() => setReqs(reqs.map((x, j) => j === i ? { ...x, state: 'approved' } : x))}>Approve</Button></div>
          : <span style={{ font: 'var(--type-label)', fontSize: 13, color: r.state === 'approved' ? 'var(--moss-600)' : 'var(--text-subtle)' }}>{r.state === 'approved' ? 'Approved' : 'Declined'}</span>}
      </div>)}</div>
    </>}
    <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', margin: '22px 0 10px' }}>Topics</div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{O.genres.map((t) => <Tag key={t} selected={(g.topics || []).includes(t)} onClick={() => set('topics', (g.topics || []).includes(t) ? g.topics.filter((x) => x !== t) : [...(g.topics || []), t])}>{t}</Tag>)}</div>
    <div style={{ marginTop: 22, padding: '4px 16px', borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
      <Switch label="Daily trivia & leaderboard" checked={g.trivia} onChange={(v) => set('trivia', v)} style={{ minHeight: 52 }} />
      <div style={{ height: 1, background: 'var(--border-subtle)' }} />
      <Switch label="Show in Looking for a group matches" checked={g.lfg !== false} onChange={(v) => set('lfg', v)} style={{ minHeight: 52 }} />
    </div>
    <div style={{ marginTop: 16 }}><Select label="Member limit" options={['10', '25', '50', '250', 'No limit']} value={g.limit || '50'} onChange={(e) => set('limit', e.target.value)} /></div>
    {!isNew && <Button fullWidth variant="ghost" icon="log-out" style={{ marginTop: 18, color: 'var(--danger)' }}>Leave group</Button>}
  </ProfilePage>;
}
Object.assign(window, { LfgScreen, GroupConfig });
