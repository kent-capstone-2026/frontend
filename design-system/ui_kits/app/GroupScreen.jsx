function GroupScreen({ group, onBack, onPlay, played, score, onConfigure }) {
  const { Card, Tabs, LeaderboardRow, Button, Badge, Avatar, IconButton, BookCover, ProgressBar } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [view, setView] = React.useState('board');
  const [range, setRange] = React.useState('week');
  const [ch, setCh] = React.useState(() => brChannels(group));
  const [openText, setOpenText] = React.useState(null);
  const [room, setRoom] = React.useState(null);
  const [roomOpen, setRoomOpen] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [sheet, setSheet] = React.useState(null);
  const [rsvps, setRsvps] = React.useState([]);
  const sendTo = (id, m) => setCh((c) => ({ ...c, text: c.text.map((t) => t.id === id ? { ...t, msgs: [...t.msgs, m] } : t) }));
  const openTextCh = (c) => { setCh((x) => ({ ...x, text: x.text.map((t) => t.id === c.id ? { ...t, unread: 0 } : t) })); setOpenText(c.id); };
  const joinRoom = (r, kind) => { setRoom({ ...r, kind }); setRoomOpen(true); setMuted(kind === 'audio' && r.id === 'quiet'); };
  const leave = () => { setRoom(null); setRoomOpen(false); };
  const joinMeeting = (m) => { const r = [...ch.audio, ...ch.video].find((x) => x.id === m.room) || ch.video[0]; joinRoom(r, m.kind); };
  const bar = room && !roomOpen ? <ConnectedBar room={room} kind={room.kind} muted={muted} setMuted={setMuted} onOpen={() => setRoomOpen(true)} onLeave={leave} /> : null;
  const totalUnread = ch.text.reduce((a, t) => a + t.unread, 0);
  const next = ch.meetings[0];
  const doneHere = played && group.id === 'sunday';
  const members = (group.id === 'sunday' ? D.members : group.members.map((n, i) => ({ name: n, points: n === D.me.name ? 640 : 900 - i * 120, detail: i === 0 ? 'Founder' : 'Member', delta: 10 * (4 - i), you: n === D.me.name }))).map((m) => m.you && doneHere ? { ...m, points: m.points + score } : m).sort((a, b) => b.points - a.points);
  const progress = [62, 88, 45, 71];
  return <div style={{ position: 'absolute', inset: 0, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', zIndex: 18 }}>
    <StatusBar />
    <div style={{ padding: '6px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <IconButton icon="arrow-left" label="Back" size="sm" onClick={onBack} />
      <div style={{ display: 'flex', gap: 8 }}><IconButton icon="user-plus" label="Invite" size="sm" /><IconButton icon="settings-2" label="Group settings" size="sm" onClick={onConfigure} /></div>
    </div>
    <div style={{ padding: '14px 20px 0' }}>
      <Eyebrow>Bookworm group · {group.size} members</Eyebrow>
      <h1 style={{ margin: '4px 0 10px', font: 'var(--type-h1)', color: 'var(--text-heading)' }}>{group.name}</h1>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><AvatarStack names={group.members.slice(0, 4)} size={28} /><PrivacyBadge privacy={group.privacy} />{group.streak > 0 && <Badge tone="clay" icon="flame">{group.streak} day streak</Badge>}</div>
      <Tabs variant="underline" fullWidth value={view} onChange={setView} style={{ marginTop: 16 }} items={[{ value: 'board', label: 'Board' }, { value: 'chat', label: 'Channels', count: totalUnread || undefined }, { value: 'club', label: 'Book club' }]} />
    </div>
    {view === 'board' && <div style={{ flex: 1, minWidth: 0, overflowX: 'hidden', overflowY: 'auto', padding: '18px 20px 30px' }}>
      <Card variant="clay" shape="leaf" padding={20}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Eyebrow style={{ color: 'var(--clay-50)' }}>Daily trivia · No. 212</Eyebrow>
          <span style={{ font: 'var(--fw-medium) 12px/1 var(--font-mono)', color: 'var(--clay-50)' }}>{doneHere ? 'Done' : 'Closes in 6h'}</span></div>
        <div style={{ font: 'var(--type-h2)', fontSize: 26, margin: '10px 0 4px' }}>{doneHere ? 'You scored ' + score : 'Opening lines & dragons'}</div>
        <div style={{ font: 'var(--type-body-sm)', color: 'var(--clay-50)', marginBottom: 16 }}>{doneHere ? 'Come back tomorrow for round 213.' : '3 questions · 15 seconds each · 2 friends have played'}</div>
        {doneHere ? <Button variant="outline" icon="share-2">Share result</Button> : <Button variant="highlight" icon="play" onClick={onPlay}>Play today's round</Button>}
      </Card>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '26px 0 10px' }}>
        <h2 style={{ margin: 0, font: 'var(--type-h2)', color: 'var(--text-heading)' }}>Standings</h2>
        <Tabs value={range} onChange={setRange} items={[{ value: 'week', label: 'Week' }, { value: 'all', label: 'All time' }]} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 2 }}>
        {members.map((m, i) => <LeaderboardRow key={m.name} rank={i + 1} name={m.name} points={range === 'all' ? m.points * 7 : m.points} detail={m.detail} delta={range === 'week' ? (m.you && doneHere ? m.delta + score : m.delta) : undefined} isYou={m.you} />)}
      </div>
    </div>}
    {view === 'chat' && <ChannelList ch={ch} connected={room && room.id} onOpenText={openTextCh} onOpenRoom={joinRoom} onNewChannel={(k) => setSheet({ type: 'channel', kind: k })} onSchedule={() => setSheet({ type: 'meeting' })} rsvps={rsvps} onRsvp={(id) => setRsvps(rsvps.includes(id) ? rsvps.filter((x) => x !== id) : [...rsvps, id])} />}
    {view === 'club' && !group.read && <div style={{ flex: 1, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 10, padding: 30, textAlign: 'center' }}>
      <BrIcon name="book-open" size={32} color="var(--bark-400)" />
      <div style={{ font: 'var(--type-h2)', color: 'var(--text-heading)' }}>Pick your first book</div>
      <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)', maxWidth: 240 }}>Choose from your Want to read shelf or let the group vote.</div>
      <Button size="sm" icon="vote">Start a vote</Button>
    </div>}
    {view === 'club' && group.read && <div style={{ flex: 1, minWidth: 0, overflowX: 'hidden', overflowY: 'auto', padding: '18px 20px 30px' }}>
      <div style={{ display: 'flex', gap: 16 }}>
        <BookCover isbn={group.read.isbn} title={group.read.title} author={group.read.author} tone={group.read.tone} width={110} onClick={() => openBook(group.read)} style={{ cursor: 'pointer' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 6 }}>
          <Eyebrow>This month's read</Eyebrow>
          <div style={{ font: 'var(--type-h2)', color: 'var(--text-heading)' }}>{group.read.title}</div>
          <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>{group.read.author}</div>
          <Badge tone="moss" icon="calendar" style={{ justifySelf: 'start', marginTop: 4 }}>{group.read.goal}</Badge>
          <Button size="sm" variant="outline" icon="shopping-bag" onClick={() => openBook(group.read)} style={{ justifySelf: 'start', marginTop: 6 }}>Get a copy</Button>
        </div>
      </div>
      <SectionHead title="Where everyone's at" />
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14 }}>
        {group.members.map((n, i) => <div key={n} style={{ display: 'flex', gap: 12, alignItems: 'center' }}><Avatar name={n} size={32} ring={n === D.me.name ? 'var(--moss-400)' : false} /><ProgressBar value={progress[i % 4]} label={n.split(' ')[0] + (n === D.me.name ? ' (you)' : '')} showValue style={{ flex: 1 }} tone={n === D.me.name ? 'moss' : 'clay'} /></div>)}
      </div>
      {next && <Card variant="sunken" padding={16} style={{ marginTop: 20 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span style={{ width: 40, height: 40, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', display: 'grid', placeItems: 'center', background: 'var(--surface-card)', color: 'var(--slate-700)' }}><BrIcon name={next.kind === 'video' ? 'video' : 'audio-lines'} size={20} /></span>
          <div style={{ flex: 1, minWidth: 0 }}><Eyebrow>Next meeting · {next.kind === 'video' ? 'Video call' : 'Audio call'}</Eyebrow><div style={{ font: 'var(--type-label)', fontSize: 16, color: 'var(--text-heading)', marginTop: 4 }}>{next.title}</div>
            <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)', marginTop: 2 }}>{next.when}{next.repeat ? ' · ' + next.repeat : ''} · hosted by {next.host.split(' ')[0]}</div></div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}><Button size="sm" icon={next.kind === 'video' ? 'video' : 'audio-lines'} onClick={() => joinMeeting(next)}>Join now</Button><Button size="sm" variant={rsvps.includes(next.id) ? 'ghost' : 'outline'} icon={rsvps.includes(next.id) ? 'check' : 'calendar-plus'} onClick={() => setRsvps(rsvps.includes(next.id) ? rsvps.filter((x) => x !== next.id) : [...rsvps, next.id])}>{rsvps.includes(next.id) ? 'Going' : 'RSVP'}</Button><Button size="sm" variant="ghost" onClick={() => setSheet({ type: 'meeting' })}>Schedule another</Button></div>
      </Card>}
    </div>}
    {view !== 'chat' || !openText ? bar : null}
    {openText && <ChannelChat channel={ch.text.find((t) => t.id === openText)} bookTitle={group.read ? group.read.title : 'the book'} onBack={() => setOpenText(null)} onSend={sendTo} connectedBar={bar} />}
    {room && roomOpen && room.kind === 'audio' && <AudioRoom room={room} group={group} muted={muted} setMuted={setMuted} onMinimize={() => setRoomOpen(false)} onLeave={leave} />}
    {room && roomOpen && room.kind === 'video' && <VideoRoom room={room} group={group} muted={muted} setMuted={setMuted} onMinimize={() => { setRoomOpen(false); setView('chat'); }} onLeave={leave} />}
    {sheet && sheet.type === 'channel' && <NewChannelSheet kind={sheet.kind} onClose={() => setSheet(null)} onCreate={(k, c) => { setCh((x) => ({ ...x, [k]: [...x[k], c] })); setSheet(null); setView('chat'); if (k === 'text') setOpenText(c.id); }} />}
    {sheet && sheet.type === 'meeting' && <ScheduleSheet group={group} onClose={() => setSheet(null)} onCreate={(m) => { setCh((x) => ({ ...x, meetings: [m, ...x.meetings] })); setRsvps([...rsvps, m.id]); setSheet(null); setView('chat'); }} />}
  </div>;
}
window.GroupScreen = GroupScreen;
