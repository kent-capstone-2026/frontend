function TriviaScreen({ onExit, onFinish }) {
  const { AnswerOption, IconButton, Button, ProgressBar, Toast, Icon } = window.BookbindingDesignSystem_bb270b;
  const qs = window.BR_DATA.questions;
  const [i, setI] = React.useState(0);
  const [pick, setPick] = React.useState(null);
  const [score, setScore] = React.useState(0);
  const [time, setTime] = React.useState(15);
  const [done, setDone] = React.useState(false);
  const q = qs[i];
  React.useEffect(() => { if (pick !== null || done) return; if (time <= 0) { setPick(-1); return; } const t = setTimeout(() => setTime(time - 1), 1000); return () => clearTimeout(t); }, [time, pick, done]);
  const choose = (k) => { if (pick !== null) return; setPick(k); if (k === q.answer) setScore(score + 40 + time * 4); };
  const next = () => { if (i + 1 >= qs.length) { setDone(true); return; } setI(i + 1); setPick(null); setTime(15); };
  const stateOf = (k) => pick === null ? 'idle' : k === q.answer ? 'correct' : k === pick ? 'wrong' : 'dimmed';
  return <div style={{ position: 'absolute', inset: 0, background: 'var(--texture-grain), var(--surface-page)', display: 'flex', flexDirection: 'column', zIndex: 20 }}>
    <StatusBar />
    <div style={{ padding: '6px 20px 0', display: 'flex', alignItems: 'center', gap: 14 }}>
      <IconButton icon="x" label="Quit" size="sm" onClick={onExit} />
      <ProgressBar value={i + (pick !== null || done ? 1 : 0)} max={qs.length} tone="ink" size="sm" style={{ flex: 1 }} />
      <span style={{ font: 'var(--type-numeral)', fontSize: 14, color: 'var(--text-heading)' }}>{score}</span>
    </div>
    {done ? <div style={{ flex: 1, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 10, padding: 30, textAlign: 'center' }}>
      <Eyebrow>Round 212 complete</Eyebrow>
      <div style={{ font: 'var(--fw-regular) 96px/1 var(--font-display)', color: 'var(--moss-600)', animation: 'brIn var(--dur-slow) var(--ease-spring) both' }}>{score}</div>
      <div style={{ font: 'var(--type-body)', color: 'var(--text-muted)', maxWidth: 260 }}>points added to Sunday Readers. Let's see where that puts you.</div>
      <div style={{ marginTop: 18 }}><Button size="lg" iconRight="arrow-right" onClick={() => onFinish(score)}>See standings</Button></div>
    </div> : <>
      <div style={{ padding: '28px 24px 0', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Eyebrow>Question {i + 1} of {qs.length}</Eyebrow>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, font: 'var(--type-numeral)', fontSize: 15, color: time <= 5 && pick === null ? 'var(--clay-500)' : 'var(--text-heading)' }}><Icon name="timer" size={16} />00:{String(Math.max(time, 0)).padStart(2, '0')}</span>
        </div>
        <h1 style={{ margin: '14px 0 26px', font: 'var(--type-h2)', fontSize: 27, color: 'var(--text-heading)', textWrap: 'pretty' }}>{q.q}</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 9 }}>
          {q.options.map((o, k) => <AnswerOption key={o} letter={'ABCD'[k]} state={stateOf(k)} disabled={pick !== null} onClick={() => choose(k)}>{o}</AnswerOption>)}
        </div>
      </div>
      <div style={{ padding: '14px 20px 40px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12, minHeight: 150, alignContent: 'end' }}>
        {pick !== null && <>
          <Toast tone={pick === q.answer ? 'reward' : 'neutral'} icon={pick === q.answer ? 'sparkles' : 'book-open'} title={pick === q.answer ? 'Correct! +' + (40 + time * 4) : pick === -1 ? "Time's up" : 'Not quite'} message={pick === q.answer ? 'Faster answers score more.' : 'It was ' + q.options[q.answer] + '.'} style={{ maxWidth: 'none' }} />
          <Button fullWidth size="lg" variant="secondary" iconRight="arrow-right" onClick={next}>{i + 1 >= qs.length ? 'Finish' : 'Next question'}</Button>
        </>}
      </div>
    </>}
  </div>;
}
window.TriviaScreen = TriviaScreen;
