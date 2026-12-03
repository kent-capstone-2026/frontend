function GamesScreen({ played, score, onPlay }) {
  const { Card, Button, Badge, Tabs } = window.BookbindingDesignSystem_bb270b;
  const D = window.BR_DATA;
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const done = [true, true, true, true, true, played, false];
  const rounds = [
    { g: D.groups[0], topic: 'Opening lines & dragons', status: played ? 'done' : 'open', meta: played ? 'You scored ' + score : 'Closes in 6h · 2 of 4 played' },
    { g: D.groups[1], topic: 'Victorian pen names', status: 'done', meta: 'You scored 188 · 5th of 12' },
    { g: D.groups[2], topic: 'Fungi, forests & field guides', status: 'open', meta: 'Closes in 6h · 5 of 7 played' },
  ];
  return <div style={{ flex: 1, minWidth: 0, overflowX: 'hidden', overflowY: 'auto', padding: '6px 20px 28px' }}>
    <h1 style={{ margin: 0, font: 'var(--type-h1)', color: 'var(--text-heading)' }}>Games</h1>
    <Card padding={16} style={{ marginTop: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><div style={{ font: 'var(--fw-regular) 36px/1 var(--font-display)', color: 'var(--clay-500)' }}>{played ? 6 : 5}</div><div style={{ font: 'var(--type-body-sm)', color: 'var(--text-muted)' }}>day streak</div></div>
        <Badge tone="clay" icon="flame">Best: 21</Badge>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6, marginTop: 14 }}>
        {days.map((d, i) => <div key={i} style={{ display: 'grid', justifyItems: 'center', gap: 6 }}>
          <span style={{ width: 34, height: 34, borderRadius: 'var(--radius-leaf-sm)', display: 'grid', placeItems: 'center', background: done[i] ? 'var(--clay-500)' : i === 5 ? 'var(--surface-card)' : 'var(--surface-sunken)', border: i === 5 && !done[i] ? '1.5px dashed var(--clay-400)' : 0, color: 'var(--paper-50)' }}>{done[i] && <BrIcon name="flame" size={16} />}</span>
          <span style={{ font: 'var(--fw-medium) 11px/1 var(--font-mono)', color: i === 5 ? 'var(--text-heading)' : 'var(--text-subtle)' }}>{d}</span>
        </div>)}
      </div>
    </Card>
    <SectionHead title="Today's rounds" />
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 10 }}>
      {rounds.map((r) => <div key={r.g.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 'var(--radius-lg)', background: r.status === 'open' ? 'var(--surface-card)' : 'var(--surface-sunken)', boxShadow: r.status === 'open' ? 'var(--shadow-sm)' : 'none' }}>
        <div style={{ width: 44, height: 44, flex: 'none', borderRadius: 'var(--radius-leaf-sm)', display: 'grid', placeItems: 'center', background: r.status === 'open' ? 'var(--clay-50)' : 'var(--moss-50)', color: r.status === 'open' ? 'var(--clay-500)' : 'var(--moss-600)' }}><BrIcon name={r.status === 'open' ? 'brain' : 'check'} size={22} /></div>
        <div style={{ flex: 1, minWidth: 0 }}><Eyebrow>{r.g.name}</Eyebrow><div style={{ font: 'var(--type-label)', fontSize: 15, color: 'var(--text-heading)', marginTop: 2 }}>{r.topic}</div><div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)' }}>{r.meta}</div></div>
        {r.status === 'open' ? <Button size="sm" variant="secondary" onClick={onPlay}>Play</Button> : <Badge tone="moss">Done</Badge>}
      </div>)}
    </div>
  </div>;
}
window.GamesScreen = GamesScreen;
