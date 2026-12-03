function brCount(list) { return (list || []).reduce((a, c) => a + 1 + (c.replies ? c.replies.length : 0), 0); }
function CommentRow({ c, onReply, depth = 0, postId, highlight }) {
  const { Avatar } = window.BookbindingDesignSystem_bb270b;
  const [liked, setLiked] = React.useState(false);
  const D = window.BR_DATA;
  const me = c.who === D.me.name;
  return <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', animation: c.fresh ? 'brIn var(--dur-slow) var(--ease-spring) both' : undefined }}>
      <Avatar name={c.who} size={depth ? 26 : 32} tone={me ? 'clay' : undefined} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ padding: '9px 12px', borderRadius: '4px 16px 16px 16px', background: highlight === c.id ? 'var(--ochre-50)' : me ? 'var(--moss-50)' : 'var(--surface-card)', boxShadow: me ? 'inset 0 0 0 1.5px var(--moss-100)' : 'var(--shadow-xs)' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}><span style={{ font: 'var(--type-label)', fontSize: 13, color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{me ? 'You' : c.who}</span>{c.op && <span style={{ font: 'var(--fw-medium) 10px/1 var(--font-mono)', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--moss-700)', background: 'var(--moss-100)', padding: '3px 5px', borderRadius: 4 }}>Author</span>}</div>
          <div style={{ font: 'var(--type-body-sm)', fontSize: 14, color: 'var(--text-body)', marginTop: 2, overflowWrap: 'anywhere', textWrap: 'pretty' }}>{c.to && <span style={{ color: 'var(--moss-700)', fontWeight: 600 }}>@{c.to.split(' ')[0]} </span>}{c.text}</div>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '6px 4px 0', font: 'var(--fw-medium) 12px/1 var(--font-body)', color: 'var(--text-muted)' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{c.time}</span>
          <button onClick={() => setLiked(!liked)} style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, color: liked ? 'var(--clay-500)' : 'inherit', font: 'inherit', fontWeight: 600 }}><BrIcon name="heart" size={13} />{(c.likes || 0) + (liked ? 1 : 0) || 'Like'}</button>
          <button onClick={() => onReply(c)} style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit', fontWeight: 600 }}>Reply</button>
        </div>
      </div>
    </div>
    {c.replies && c.replies.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10, paddingLeft: 42 }}>{c.replies.map((r) => <CommentRow key={r.id} c={r} depth={1} onReply={() => onReply(c, r.who)} highlight={highlight} />)}</div>}
  </div>;
}
function PostDetail({ item, comments, onComment, onClose, saved, onWant, focus, highlight }) {
  const { Avatar, IconButton, Tabs } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const [text, setText] = React.useState('');
  const [reply, setReply] = React.useState(null);
  const [sort, setSort] = React.useState('top');
  const inRef = React.useRef(null);
  const endRef = React.useRef(null);
  React.useEffect(() => { if (focus && inRef.current) setTimeout(() => inRef.current.focus(), 300); }, []);
  const list = [...(comments || [])].sort((a, b) => sort === 'top' ? (b.likes || 0) + (b.replies || []).length - (a.likes || 0) - (a.replies || []).length : (b.order || 0) - (a.order || 0));
  const send = () => { if (!text.trim()) return; onComment(item.id, { id: 'c' + Date.now(), who: D.me.name, text: text.trim(), time: 'now', likes: 0, fresh: true, order: Date.now(), to: reply && reply.to ? reply.to : null, replies: [] }, reply ? reply.parent.id : null); setText(''); setReply(null); setSort('new'); };
  const n = brCount(comments);
  return <div style={{ position: 'absolute', inset: 0, zIndex: 23, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', animation: 'brSlide var(--dur-base) var(--ease-out) both' }}>
    <StatusBar />
    <div style={{ padding: '6px 16px 10px', display: 'flex', alignItems: 'center', gap: 10 }}>
      <IconButton icon="arrow-left" label="Back" size="sm" onClick={onClose} />
      <div style={{ flex: 1, textAlign: 'center', font: 'var(--type-label)', fontSize: 16, color: 'var(--text-heading)' }}>Post</div>
      <IconButton icon="share-2" label="Share" size="sm" variant="ghost" />
    </div>
    <div style={{ flex: 1, minWidth: 0, overflowY: 'auto', overflowX: 'hidden', padding: '4px 16px 20px' }}>
      <FeedItem item={item} onWant={onWant} saved={saved} detail />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '22px 4px 14px' }}>
        <h2 style={{ margin: 0, font: 'var(--type-h2)', fontSize: 21, color: 'var(--text-heading)' }}>{n ? n + (n === 1 ? ' comment' : ' comments') : 'Comments'}</h2>
        {n > 1 && <Tabs value={sort} onChange={setSort} items={[{ value: 'top', label: 'Top' }, { value: 'new', label: 'Newest' }]} />}
      </div>
      {n === 0 ? <div style={{ display: 'grid', justifyItems: 'center', gap: 8, padding: '26px 20px', textAlign: 'center' }}><BrIcon name="message-circle" size={28} color="var(--bark-300)" /><div style={{ font: 'var(--type-label)', color: 'var(--text-heading)' }}>No comments yet</div><div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>Start the conversation.</div></div>
        : <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>{list.map((c) => <CommentRow key={c.id} c={c} highlight={highlight} onReply={(parent, to) => { setReply({ parent, to: to || parent.who }); inRef.current && inRef.current.focus(); }} />)}</div>}
      <div ref={endRef} />
    </div>
    <div style={{ background: 'var(--surface-card)', boxShadow: '0 -1px 0 var(--border-subtle), 0 -8px 24px rgba(47,40,33,.06)', padding: '10px 14px 30px' }}>
      {reply && <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 4px 8px', font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)' }}><BrIcon name="corner-down-right" size={14} /><span style={{ flex: 1 }}>Replying to <b style={{ color: 'var(--text-heading)', fontWeight: 600 }}>{reply.to === D.me.name ? 'yourself' : reply.to.split(' ')[0]}</b></span><button aria-label="Cancel reply" onClick={() => setReply(null)} style={{ border: 0, background: 'transparent', padding: 2, cursor: 'pointer', color: 'var(--bark-500)', display: 'flex' }}><BrIcon name="x" size={15} /></button></div>}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <Avatar name={D.me.name} size={34} tone="clay" />
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 6, height: 42, padding: '0 6px 0 14px', borderRadius: 99, background: 'var(--surface-page)', boxShadow: 'inset 0 0 0 1.5px var(--border-default)' }}>
          <input ref={inRef} value={text} onChange={(e) => setText(e.target.value.slice(0, 300))} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder={reply ? 'Write a reply…' : 'Add a comment…'} style={{ flex: 1, minWidth: 0, border: 0, outline: 'none', boxShadow: 'none', background: 'transparent', font: 'var(--type-body-sm)', fontSize: 15, color: 'var(--text-heading)' }} />
          <button aria-label="Send" onClick={send} disabled={!text.trim()} style={{ width: 32, height: 32, flex: 'none', borderRadius: '50%', border: 0, display: 'grid', placeItems: 'center', cursor: text.trim() ? 'pointer' : 'default', background: text.trim() ? 'var(--moss-600)' : 'var(--paper-200)', color: text.trim() ? 'var(--paper-50)' : 'var(--bark-400)', transition: 'background var(--dur-fast) var(--ease-out)' }}><BrIcon name="arrow-up" size={17} /></button>
        </div>
      </div>
    </div>
  </div>;
}
Object.assign(window, { PostDetail, CommentRow, brCount });
