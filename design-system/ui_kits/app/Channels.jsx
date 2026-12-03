function brChannels(group) {
  const D = window.BR_DATA;
  const book = group.read ? group.read.title : 'the book';
  const slug = book.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const others = group.members.filter((n) => n !== D.me.name);
  return {
    text: [
      { id: 'general', name: 'general', unread: group.unread || 0, msgs: group.id === 'sunday' ? D.messages : [{ who: others[0] || D.me.name, text: 'Welcome in! Say hi and tell us what you are reading.', time: '8:30' }] },
      { id: 'spoilers', name: slug + '-spoilers', spoiler: true, unread: 2, msgs: [{ who: others[0] || D.me.name, text: 'The albatross scene. That is all.', time: '8:02' }, { who: others[1] || D.me.name, text: 'I had to put the book down for a minute after Part 4.', time: '8:40' }] },
      { id: 'recs', name: 'recommendations', unread: 0, msgs: [{ who: others[2] || D.me.name, text: 'If you liked this, try Jonathan Strange & Mr Norrell next.', time: 'Yesterday' }] },
      { id: 'trivia', name: 'trivia-banter', unread: 0, msgs: [{ who: others[0] || D.me.name, text: 'Who guessed Smaug in under 3 seconds? Asking for a friend.', time: 'Yesterday' }] },
    ],
    audio: [
      { id: 'reading-room', name: 'Reading room', desc: 'Drop in and chat', live: others.slice(0, 2) },
      { id: 'quiet', name: 'Quiet co-reading', desc: 'Mics off, just company', live: others.slice(2, 3) },
    ],
    video: [
      { id: 'club-call', name: 'Book club call', desc: 'Scheduled meetings happen here', live: [] },
      { id: 'hangout', name: 'Hangout', desc: 'Cameras optional', live: [] },
    ],
    meetings: [
      { id: 'm1', title: book + ': Parts 3 and 4', kind: 'video', room: 'club-call', when: 'Sun · 4:00 pm', host: others[0] || D.me.name, rsvp: 3, repeat: 'Every other Sunday' },
      { id: 'm2', title: 'Read-along sprint', kind: 'audio', room: 'reading-room', when: 'Wed · 8:00 pm', host: others[2] || D.me.name, rsvp: 2, repeat: 'Weekly' },
    ],
  };
}
function ChannelRow({ icon, name, badge, sub, right, onClick, active }) {
  return <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, padding: '6px 10px', borderRadius: 'var(--radius-md)', cursor: 'pointer', background: active ? 'var(--moss-50)' : 'transparent' }}>
    <BrIcon name={icon} size={18} color={badge ? 'var(--bark-900)' : 'var(--bark-400)'} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ font: badge ? 'var(--type-label)' : 'var(--type-body)', fontSize: 15, color: badge ? 'var(--text-heading)' : 'var(--text-body)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</div>
      {sub}
    </div>
    {right}
    {badge ? <span style={{ minWidth: 20, height: 20, padding: '0 6px', borderRadius: 99, background: 'var(--clay-500)', color: 'var(--paper-50)', font: 'var(--fw-semibold) 11px/20px var(--font-mono)', textAlign: 'center' }}>{badge}</span> : null}
  </div>;
}
function LiveDot() { return <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--clay-400)', boxShadow: '0 0 0 3px var(--clay-100)', flex: 'none' }} />; }
function ChannelList({ ch, connected, onOpenText, onOpenRoom, onNewChannel, onSchedule, rsvps, onRsvp }) {
  const { Button, Badge } = window.BookbindingDesignSystem_bb270b;
  const Head = ({ children, onAdd }) => <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 4px 6px' }}><Eyebrow>{children}</Eyebrow>{onAdd && <button aria-label="Add" onClick={onAdd} style={{ border: 0, background: 'transparent', padding: 4, cursor: 'pointer', color: 'var(--bark-500)', display: 'flex' }}><BrIcon name="plus" size={16} /></button>}</div>;
  const roomRow = (r, kind) => { const inRoom = connected === r.id; const live = inRoom ? [...r.live, window.BR_DATA.me.name] : r.live; return <ChannelRow key={r.id} icon={kind === 'audio' ? 'audio-lines' : 'video'} name={r.name} active={inRoom} onClick={() => onOpenRoom(r, kind)}
    sub={live.length ? <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}><AvatarStack names={live} size={18} /><span style={{ font: 'var(--fw-medium) 11px/1 var(--font-mono)', color: 'var(--clay-500)' }}>{live.length} in now</span></div> : <div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-subtle)' }}>{r.desc}</div>}
    right={live.length ? <LiveDot /> : null} />; };
  return <div style={{ flex: 1, minWidth: 0, overflowX: 'hidden', overflowY: 'auto', padding: '14px 16px 30px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 4px 8px' }}><Eyebrow>Upcoming meetings</Eyebrow><button onClick={onSchedule} style={{ border: 0, background: 'transparent', padding: 0, color: 'var(--text-link)', font: 'var(--type-label)', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}><BrIcon name="calendar-plus" size={15} />Schedule</button></div>
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8 }}>
      {ch.meetings.map((m) => { const on = rsvps.includes(m.id); return <div key={m.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
        <span style={{ width: 40, height: 40, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', display: 'grid', placeItems: 'center', background: m.kind === 'video' ? 'var(--slate-100)' : 'var(--moss-50)', color: m.kind === 'video' ? 'var(--slate-700)' : 'var(--moss-700)' }}><BrIcon name={m.kind === 'video' ? 'video' : 'audio-lines'} size={20} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.title}</div>
          <div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.when} · {m.kind === 'video' ? 'Video' : 'Audio'} · {m.rsvp + (on ? 1 : 0)} going</div>
        </div>
        <Button size="sm" variant={on ? 'ghost' : 'outline'} icon={on ? 'check' : undefined} onClick={() => onRsvp(m.id)}>{on ? 'Going' : 'RSVP'}</Button>
      </div>; })}
    </div>
    <Head onAdd={() => onNewChannel('text')}>Text channels</Head>
    {ch.text.map((c) => <ChannelRow key={c.id} icon={c.spoiler ? 'eye-off' : 'hash'} name={c.name} badge={c.unread} onClick={() => onOpenText(c)} />)}
    <Head onAdd={() => onNewChannel('audio')}>Audio rooms</Head>
    {ch.audio.map((r) => roomRow(r, 'audio'))}
    <Head onAdd={() => onNewChannel('video')}>Video rooms</Head>
    {ch.video.map((r) => roomRow(r, 'video'))}
  </div>;
}
function ChannelChat({ channel, onBack, onSend, connectedBar, bookTitle }) {
  const { Avatar, IconButton, Button } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [draft, setDraft] = React.useState('');
  const [revealed, setRevealed] = React.useState(!channel.spoiler);
  const send = () => { if (!draft.trim()) return; onSend(channel.id, { who: D.me.name, text: draft.trim(), time: '9:41' }); setDraft(''); };
  return <div style={{ position: 'absolute', inset: 0, zIndex: 5, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', animation: 'brSlide var(--dur-base) var(--ease-out) both' }}>
    <StatusBar />
    <div style={{ padding: '6px 16px 10px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--border-subtle)' }}>
      <IconButton icon="arrow-left" label="Back to channels" size="sm" onClick={onBack} />
      <BrIcon name={channel.spoiler ? 'eye-off' : 'hash'} size={18} color="var(--bark-500)" />
      <div style={{ flex: 1, minWidth: 0, font: 'var(--type-label)', fontSize: 16, color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{channel.name}</div>
      <IconButton icon="pin" label="Pinned" size="sm" variant="ghost" />
    </div>
    {channel.spoiler && !revealed ? <div style={{ flex: 1, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 10, padding: 30, textAlign: 'center' }}>
      <BrIcon name="eye-off" size={30} color="var(--bark-400)" />
      <div style={{ font: 'var(--type-h2)', color: 'var(--text-heading)' }}>Spoilers ahead</div>
      <div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)', maxWidth: 250 }}>This channel talks freely about the end of {bookTitle}.</div>
      <Button size="sm" variant="outline" onClick={() => setRevealed(true)}>I've finished it, show me</Button>
    </div> : <div style={{ flex: 1, minWidth: 0, overflowX: 'hidden', overflowY: 'auto', padding: '16px 18px 12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ padding: 12, borderRadius: 'var(--radius-md)', background: 'var(--surface-sunken)', font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)' }}>This is the start of <b style={{ color: 'var(--text-heading)', fontWeight: 600 }}>#{channel.name}</b>.{channel.spoiler ? ' Spoilers allowed.' : ''}</div>
      {channel.msgs.map((m, i) => { const me = m.who === D.me.name; return <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexDirection: me ? 'row-reverse' : 'row' }}>
        {!me && <Avatar name={m.who} size={28} />}
        <div style={{ maxWidth: '76%', minWidth: 0 }}>
          {!me && <div style={{ font: 'var(--fw-semibold) 12px/1.4 var(--font-body)', color: 'var(--text-muted)', margin: '0 0 3px 4px' }}>{m.who.split(' ')[0]} <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: 10, color: 'var(--text-subtle)' }}>{m.time}</span></div>}
          <div style={{ padding: '10px 14px', borderRadius: me ? '18px 18px 4px 18px' : '18px 18px 18px 4px', background: me ? 'var(--moss-600)' : 'var(--surface-card)', color: me ? 'var(--text-on-brand)' : 'var(--text-body)', boxShadow: me ? 'none' : 'var(--shadow-xs)', font: 'var(--type-body-sm)', fontSize: 15, overflowWrap: 'anywhere' }}>{m.text}</div>
        </div>
      </div>; })}
    </div>}
    {connectedBar}
    <div style={{ display: 'flex', gap: 8, padding: '10px 16px 34px', borderTop: '1px solid var(--border-subtle)', background: 'var(--surface-card)' }}>
      <IconButton icon="book-open" label="Share a passage" size="sm" />
      <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder={'Message #' + channel.name} style={{ flex: 1, minWidth: 0, height: 36, padding: '0 14px', borderRadius: 99, border: '1.5px solid var(--border-default)', background: 'var(--surface-page)', font: 'var(--type-body-sm)', outline: 'none' }} />
      <IconButton icon="send" label="Send" size="sm" variant="primary" onClick={send} />
    </div>
  </div>;
}
function useSpeaker(people) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => { const t = setInterval(() => setI((x) => x + 1), 1700); return () => clearInterval(t); }, []);
  return people.length ? people[i % people.length] : null;
}
function RoomControl({ icon, label, on, danger, onClick }) {
  return <button onClick={onClick} aria-label={label} style={{ display: 'grid', justifyItems: 'center', gap: 6, border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--paper-100)', font: 'var(--fw-medium) 11px/1 var(--font-body)', minWidth: 56 }}>
    <span style={{ width: 52, height: 52, borderRadius: '50%', display: 'grid', placeItems: 'center', background: danger ? 'var(--danger)' : on ? 'var(--paper-50)' : 'rgba(252,250,245,.14)', color: danger ? 'var(--paper-50)' : on ? 'var(--bark-900)' : 'var(--paper-50)', transition: 'background var(--dur-fast) var(--ease-out)' }}><BrIcon name={icon} size={22} /></span>{label}
  </button>;
}
function AudioRoom({ room, group, muted, setMuted, onMinimize, onLeave }) {
  const { Avatar, Badge } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [hand, setHand] = React.useState(false);
  const speakers = [...room.live, D.me.name];
  const listeners = group.members.filter((n) => !speakers.includes(n));
  const talking = useSpeaker(speakers.filter((n) => n !== D.me.name || !muted));
  return <div style={{ position: 'absolute', inset: 0, zIndex: 6, background: 'var(--texture-grain), var(--bark-900)', display: 'flex', flexDirection: 'column', color: 'var(--paper-50)', animation: 'brIn var(--dur-base) var(--ease-out) both' }}>
    <StatusBar dark />
    <div style={{ padding: '6px 20px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
      <button onClick={onMinimize} aria-label="Minimise" style={{ width: 36, height: 36, borderRadius: '50%', border: 0, background: 'rgba(252,250,245,.12)', color: 'var(--paper-50)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><BrIcon name="chevron-down" size={20} /></button>
      <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: 'var(--type-label)', fontSize: 16 }}>{room.name}</div><div style={{ font: 'var(--fw-medium) 11px/1.4 var(--font-mono)', color: 'var(--bark-300)' }}>{group.name} · audio</div></div>
      <Badge tone="clay" variant="solid" icon="radio">Live</Badge>
    </div>
    <div style={{ margin: '18px 20px 0', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(252,250,245,.08)', display: 'flex', gap: 10, alignItems: 'center', font: 'var(--type-body-sm)' }}>
      <BrIcon name="book-open" size={16} color="var(--ochre-300)" /><span style={{ flex: 1, minWidth: 0 }}>Talking about <b style={{ fontWeight: 600 }}>{group.read ? group.read.title : 'anything'}</b>{group.read ? ', Part 3' : ''}</span>
    </div>
    <div style={{ flex: 1, overflowY: 'auto', padding: '26px 20px' }}>
      <Eyebrow style={{ color: 'var(--bark-300)', marginBottom: 16 }}>Speaking · {speakers.length}</Eyebrow>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: '22px 10px' }}>
        {speakers.map((n) => { const me = n === D.me.name; const t = talking === n; return <div key={n} style={{ display: 'grid', justifyItems: 'center', gap: 8, minWidth: 0 }}>
          <span style={{ position: 'relative', borderRadius: '50%', boxShadow: t ? '0 0 0 3px var(--bark-900), 0 0 0 6px var(--moss-300)' : '0 0 0 3px var(--bark-900)', transition: 'box-shadow var(--dur-fast) var(--ease-out)' }}>
            <Avatar name={n} size={72} />
            {(me && muted) && <span style={{ position: 'absolute', right: -2, bottom: -2, width: 24, height: 24, borderRadius: '50%', background: 'var(--danger)', display: 'grid', placeItems: 'center', boxShadow: '0 0 0 3px var(--bark-900)' }}><BrIcon name="mic-off" size={13} /></span>}
            {me && hand && <span style={{ position: 'absolute', left: -4, top: -4, width: 26, height: 26, borderRadius: '50%', background: 'var(--ochre-300)', color: 'var(--bark-900)', display: 'grid', placeItems: 'center' }}><BrIcon name="hand" size={14} /></span>}
          </span>
          <span style={{ font: 'var(--type-label)', fontSize: 13, maxWidth: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{me ? 'You' : n.split(' ')[0]}</span>
        </div>; })}
      </div>
      {listeners.length > 0 && <>
        <Eyebrow style={{ color: 'var(--bark-300)', margin: '30px 0 12px' }}>Listening · {listeners.length}</Eyebrow>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>{listeners.map((n) => <div key={n} style={{ display: 'grid', justifyItems: 'center', gap: 6 }}><Avatar name={n} size={44} /><span style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--bark-300)' }}>{n.split(' ')[0]}</span></div>)}</div>
      </>}
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-around', padding: '14px 16px 40px', borderTop: '1px solid rgba(252,250,245,.08)' }}>
      <RoomControl icon={muted ? 'mic-off' : 'mic'} label={muted ? 'Unmute' : 'Mute'} on={!muted} onClick={() => setMuted(!muted)} />
      <RoomControl icon="hand" label={hand ? 'Lower' : 'Raise hand'} on={hand} onClick={() => setHand(!hand)} />
      <RoomControl icon="book-open" label="Passage" />
      <RoomControl icon="phone-off" label="Leave" danger onClick={onLeave} />
    </div>
  </div>;
}
function VideoRoom({ room, group, muted, setMuted, onMinimize, onLeave }) {
  const { Avatar } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [cam, setCam] = React.useState(true);
  const [secs, setSecs] = React.useState(0);
  React.useEffect(() => { const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const people = [...(room.live.length ? room.live : group.members.filter((n) => n !== D.me.name).slice(0, 3)), D.me.name];
  const talking = useSpeaker(people.filter((n) => n !== D.me.name));
  const tones = ['var(--moss-700)', 'var(--slate-700)', 'var(--berry-700)', 'var(--clay-700)'];
  const cols = people.length <= 2 ? 1 : 2;
  return <div style={{ position: 'absolute', inset: 0, zIndex: 6, background: 'var(--bark-900)', display: 'flex', flexDirection: 'column', color: 'var(--paper-50)', animation: 'brIn var(--dur-base) var(--ease-out) both' }}>
    <StatusBar dark />
    <div style={{ padding: '6px 20px 10px', display: 'flex', alignItems: 'center', gap: 10 }}>
      <button onClick={onMinimize} aria-label="Minimise" style={{ width: 36, height: 36, borderRadius: '50%', border: 0, background: 'rgba(252,250,245,.12)', color: 'var(--paper-50)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><BrIcon name="chevron-down" size={20} /></button>
      <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: 'var(--type-label)', fontSize: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{room.name}</div><div style={{ font: 'var(--fw-medium) 11px/1.4 var(--font-mono)', color: 'var(--bark-300)' }}>{String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')} · {people.length} people</div></div>
      {group.read && <span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 99, background: 'rgba(252,250,245,.12)', font: 'var(--fw-medium) 12px/1 var(--font-body)', maxWidth: 140, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><BrIcon name="book-open" size={14} color="var(--ochre-300)" />{group.read.title}</span>}
    </div>
    <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(' + cols + ', minmax(0,1fr))', gridAutoRows: '1fr', gap: 8, padding: '0 12px' }}>
      {people.map((n, i) => { const me = n === D.me.name; const off = me && !cam; return <div key={n} style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: off ? 'var(--bark-800)' : 'var(--texture-grain), ' + tones[i % 4], display: 'grid', placeItems: 'center', boxShadow: talking === n ? 'inset 0 0 0 3px var(--ochre-300)' : 'none', transition: 'box-shadow var(--dur-fast) var(--ease-out)' }}>
        <div style={{ display: 'grid', justifyItems: 'center', gap: 8 }}>
          <Avatar name={n} size={off ? 56 : 64} />
          {!off && <span style={{ font: 'var(--fw-medium) 10px/1 var(--font-mono)', color: 'rgba(252,250,245,.55)', letterSpacing: '.06em', textTransform: 'uppercase' }}>Camera feed</span>}
          {off && <span style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--bark-300)' }}>Camera off</span>}
        </div>
        <span style={{ position: 'absolute', left: 8, bottom: 8, display: 'flex', alignItems: 'center', gap: 5, padding: '4px 8px', borderRadius: 99, background: 'rgba(33,28,23,.6)', font: 'var(--fw-semibold) 12px/1 var(--font-body)' }}>{(me && muted) && <BrIcon name="mic-off" size={12} color="var(--clay-200)" />}{me ? 'You' : n.split(' ')[0]}</span>
      </div>; })}
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-around', padding: '16px 10px 40px' }}>
      <RoomControl icon={muted ? 'mic-off' : 'mic'} label={muted ? 'Unmute' : 'Mute'} on={!muted} onClick={() => setMuted(!muted)} />
      <RoomControl icon={cam ? 'video' : 'video-off'} label={cam ? 'Camera' : 'Camera off'} on={cam} onClick={() => setCam(!cam)} />
      <RoomControl icon="book-open" label="Passage" />
      <RoomControl icon="message-square" label="Chat" onClick={onMinimize} />
      <RoomControl icon="phone-off" label="Leave" danger onClick={onLeave} />
    </div>
  </div>;
}
function ConnectedBar({ room, kind, muted, setMuted, onOpen, onLeave }) {
  return <div onClick={onOpen} style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '0 12px 8px', padding: '8px 8px 8px 14px', borderRadius: 'var(--radius-pill)', background: 'var(--moss-700)', color: 'var(--paper-50)', cursor: 'pointer', boxShadow: 'var(--shadow-md)', flex: 'none' }}>
    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ochre-300)', animation: 'brPulse 1.6s var(--ease-out) infinite' }} />
    <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: 'var(--type-label)', fontSize: 13 }}>Connected · {room.name}</div><div style={{ font: 'var(--fw-medium) 10px/1.3 var(--font-mono)', color: 'var(--moss-100)' }}>{kind === 'video' ? 'Video' : 'Audio'} · tap to return</div></div>
    <button aria-label={muted ? 'Unmute' : 'Mute'} onClick={(e) => { e.stopPropagation(); setMuted(!muted); }} style={{ width: 34, height: 34, borderRadius: '50%', border: 0, background: 'rgba(252,250,245,.16)', color: 'var(--paper-50)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><BrIcon name={muted ? 'mic-off' : 'mic'} size={16} /></button>
    <button aria-label="Leave" onClick={(e) => { e.stopPropagation(); onLeave(); }} style={{ width: 34, height: 34, borderRadius: '50%', border: 0, background: 'var(--danger)', color: 'var(--paper-50)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><BrIcon name="phone-off" size={16} /></button>
  </div>;
}
function Sheet({ title, children, onClose }) {
  const { IconButton } = window.BookbindingDesignSystem_bb270b;
  return <div onClick={onClose} style={{ position: 'absolute', inset: 0, zIndex: 8, background: 'var(--surface-overlay)', display: 'flex', alignItems: 'flex-end', animation: 'brFade var(--dur-base) var(--ease-out) both' }}>
    <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxHeight: '86%', overflowY: 'auto', background: 'var(--surface-page)', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0', padding: '10px 20px 36px', boxShadow: 'var(--shadow-lg)', animation: 'brUp var(--dur-slow) var(--ease-out) both' }}>
      <div style={{ width: 40, height: 5, borderRadius: 99, background: 'var(--paper-300)', margin: '0 auto 12px' }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}><h2 style={{ margin: 0, font: 'var(--type-h2)', color: 'var(--text-heading)' }}>{title}</h2><IconButton icon="x" label="Close" size="sm" onClick={onClose} /></div>
      {children}
    </div>
  </div>;
}
function KindPicker({ value, onChange, kinds }) {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + kinds.length + ', minmax(0,1fr))', gap: 8 }}>
    {kinds.map(([id, icon, label, desc]) => { const on = value === id; return <button key={id} onClick={() => onChange(id)} aria-pressed={on} style={{ display: 'grid', justifyItems: 'center', gap: 6, padding: '12px 6px', borderRadius: 'var(--radius-md)', cursor: 'pointer', textAlign: 'center', border: '1.5px solid ' + (on ? 'var(--bark-900)' : 'var(--border-default)'), background: on ? 'var(--surface-card)' : 'transparent', boxShadow: on ? 'var(--stamp-ink)' : 'none', marginBottom: on ? 3 : 0 }}>
      <BrIcon name={icon} size={22} color={on ? 'var(--moss-600)' : 'var(--bark-500)'} />
      <span style={{ font: 'var(--type-label)', fontSize: 14, color: 'var(--text-heading)' }}>{label}</span>
      {desc && <span style={{ font: 'var(--type-body-sm)', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.3 }}>{desc}</span>}
    </button>; })}
  </div>;
}
function NewChannelSheet({ kind: k0, onCreate, onClose }) {
  const { Input, Switch, Button } = window.BookbindingDesignSystem_bb270b;
  const [kind, setKind] = React.useState(k0 || 'text');
  const [name, setName] = React.useState('');
  const [spoiler, setSpoiler] = React.useState(false);
  const clean = kind === 'text' ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-/, '') : name;
  return <Sheet title="New channel" onClose={onClose}>
    <KindPicker value={kind} onChange={setKind} kinds={[['text', 'hash', 'Text', 'Messages & passages'], ['audio', 'audio-lines', 'Audio', 'Drop-in voice'], ['video', 'video', 'Video', 'Face to face']]} />
    <Input label="Channel name" icon={kind === 'text' ? 'hash' : kind === 'audio' ? 'audio-lines' : 'video'} placeholder={kind === 'text' ? 'favourite-quotes' : kind === 'audio' ? 'Sunday reading room' : 'Monthly meet-up'} value={clean} onChange={(e) => setName(e.target.value)} style={{ marginTop: 16 }} />
    {kind === 'text' && <div style={{ marginTop: 14, padding: '4px 14px', borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}><Switch label="Spoiler channel" checked={spoiler} onChange={setSpoiler} style={{ minHeight: 48 }} /><div style={{ font: 'var(--type-body-sm)', fontSize: 12, color: 'var(--text-muted)', paddingBottom: 10, marginTop: -4 }}>Hidden behind a warning until someone confirms they've finished.</div></div>}
    <Button fullWidth size="lg" disabled={!clean.trim()} style={{ marginTop: 18 }} onClick={() => onCreate(kind, { id: 'c' + Date.now(), name: clean.trim(), spoiler, unread: 0, msgs: [], live: [], desc: kind === 'audio' ? 'Drop in and chat' : 'Cameras optional' })}>Create channel</Button>
  </Sheet>;
}
function ScheduleSheet({ group, onCreate, onClose }) {
  const { Input, Switch, Button, Select } = window.BookbindingDesignSystem_bb270b;
  const [kind, setKind] = React.useState('video');
  const [title, setTitle] = React.useState(group.read ? group.read.title + ' discussion' : 'Book club meeting');
  const [day, setDay] = React.useState('Sun');
  const [time, setTime] = React.useState('4:00 pm');
  const [repeat, setRepeat] = React.useState(true);
  const [notify, setNotify] = React.useState(true);
  return <Sheet title="Schedule a meeting" onClose={onClose}>
    <KindPicker value={kind} onChange={setKind} kinds={[['audio', 'audio-lines', 'Audio call'], ['video', 'video', 'Video call']]} />
    <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} style={{ marginTop: 16 }} />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10, marginTop: 14 }}>
      <Select label="Day" options={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} value={day} onChange={(e) => setDay(e.target.value)} />
      <Select label="Time" options={['10:00 am', '12:30 pm', '4:00 pm', '6:00 pm', '8:00 pm']} value={time} onChange={(e) => setTime(e.target.value)} />
    </div>
    {group.read && <div style={{ marginTop: 14 }}><Select label="Reading up to" options={['Part 1', 'Part 2', 'Part 3', 'Part 4', 'The end']} defaultValue="Part 4" /></div>}
    <div style={{ marginTop: 14, padding: '0 14px', borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', boxShadow: 'var(--shadow-sm)' }}>
      <Switch label="Repeat every other week" checked={repeat} onChange={setRepeat} style={{ minHeight: 50 }} />
      <div style={{ height: 1, background: 'var(--border-subtle)' }} />
      <Switch label="Notify members" checked={notify} onChange={setNotify} style={{ minHeight: 50 }} />
    </div>
    <Button fullWidth size="lg" icon="calendar-check" disabled={!title.trim()} style={{ marginTop: 18 }} onClick={() => onCreate({ id: 'm' + Date.now(), title: title.trim(), kind, room: kind === 'video' ? 'club-call' : 'reading-room', when: day + ' · ' + time, host: window.BR_DATA.me.name, rsvp: 0, repeat: repeat ? 'Every other ' + day : '' })}>Schedule</Button>
  </Sheet>;
}
Object.assign(window, { brChannels, ChannelList, ChannelChat, AudioRoom, VideoRoom, ConnectedBar, NewChannelSheet, ScheduleSheet, LiveDot });
