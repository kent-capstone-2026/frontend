const BR_ACCENTS = {
  moss:  ['#EEF2E6', '#DCE5CC', '#BCCDA0', '#98B173', '#76944F', '#5C7A3A', '#4A6530', '#3A5026', '#2B3C1C'],
  clay:  ['#FBEEE7', '#F5D8C8', '#EBB598', '#DE8F68', '#CF7147', '#B85A33', '#964727', '#73361E', '#56281A'],
  slate: ['#E6EEEF', '#DCE6E7', '#B7CBCE', '#8FAAAE', '#6B8E93', '#4E7278', '#3E5D62', '#2F4A4F', '#22373B'],
  berry: ['#F6ECEE', '#EFDCE0', '#D6B3BC', '#B98592', '#9B6474', '#7D4656', '#683947', '#532C38', '#3E2029'],
  bark:  ['#F1ECE4', '#E2D9CC', '#C4B497', '#A89A83', '#8A7C66', '#6E6150', '#574C3F', '#433A30', '#211C17'],
};
function appearanceVars(a) {
  const v = {};
  const r = BR_ACCENTS[a.accent];
  if (r && a.accent !== 'moss') {
    [50, 100, 200, 300, 400, 500, 600, 700, 800].forEach((s, i) => { v['--moss-' + s] = r[i]; });
    v['--stamp-moss'] = '0 3px 0 ' + r[8]; v['--text-link'] = r[6]; v['--text-link-hover'] = r[8];
  }
  if (!a.grain) v['--texture-grain'] = 'linear-gradient(transparent, transparent)';
  if (a.reduceMotion) ['instant', 'fast', 'base', 'slow', 'page'].forEach((k) => { v['--dur-' + k] = '1ms'; });
  if (a.density === 'compact') v['--app-gutter'] = '16px';
  return v;
}
function AppearanceSettings({ appearance, setAppearance, onBack }) {
  const { Switch, Tabs, Button, BookCover, ProgressBar, Badge } = window.BookbindingDesignSystem_bb270b;
  const set = (k, val) => setAppearance({ ...appearance, [k]: val });
  return <ProfilePage title="App appearance" onBack={onBack}>
    <div style={{ padding: 16, borderRadius: 'var(--radius-leaf)', background: 'var(--texture-grain), var(--moss-600)', color: 'var(--text-on-brand)', display: 'flex', gap: 14, alignItems: 'center', boxShadow: 'var(--shadow-md)', transition: 'background var(--dur-base) var(--ease-out)' }}>
      <BookCover isbn="9780393635522" title="The Overstory" tone="slate" width={56} />
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8 }}>
        <div style={{ font: 'var(--type-h3)', fontSize: 18 }}>Preview</div>
        <div style={{ height: 8, borderRadius: 99, background: 'rgba(0,0,0,.2)' }}><div style={{ width: '62%', height: '100%', borderRadius: 99, background: 'var(--ochre-300)' }} /></div>
      </div>
      <Button size="sm" variant="highlight">Play</Button>
    </div>
    <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'center' }}><Button size="sm">Primary</Button><Button size="sm" variant="outline">Outline</Button><a href="#" onClick={(e) => e.preventDefault()} style={{ font: 'var(--type-label)', marginLeft: 'auto' }}>A link</a></div>

    <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', margin: '26px 0 4px' }}>Accent colour</div>
    <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>Buttons, progress and highlights across the app.</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 }}>
      {Object.entries(BR_ACCENTS).map(([k, r]) => { const on = appearance.accent === k; return <button key={k} onClick={() => set('accent', k)} aria-pressed={on} style={{ display: 'grid', justifyItems: 'center', gap: 8, padding: '12px 0 10px', borderRadius: 'var(--radius-md)', border: '1.5px solid ' + (on ? 'var(--bark-900)' : 'transparent'), background: on ? 'var(--surface-card)' : 'transparent', cursor: 'pointer' }}>
        <span style={{ width: 36, height: 36, borderRadius: 'var(--radius-leaf-sm)', background: r[6], boxShadow: '0 3px 0 ' + r[8] }} />
        <span style={{ font: 'var(--fw-medium) 12px/1 var(--font-body)', color: 'var(--text-heading)', textTransform: 'capitalize' }}>{k}</span>
      </button>; })}
    </div>

    <SettingsGroup title="Feel">
      <SettingsRow icon="scan" label="Paper grain texture"><Switch checked={appearance.grain} onChange={(v) => set('grain', v)} /></SettingsRow>
      <SettingsRow icon="book-image" label="Show real covers"><Switch checked={appearance.covers} onChange={(v) => set('covers', v)} /></SettingsRow>
      <SettingsRow icon="wind" label="Reduce motion" last><Switch checked={appearance.reduceMotion} onChange={(v) => set('reduceMotion', v)} /></SettingsRow>
    </SettingsGroup>
    <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', margin: '22px 0 10px' }}>Library layout</div>
    <Tabs fullWidth value={appearance.libraryCols} onChange={(v) => set('libraryCols', v)} items={[{ value: '2', label: 'Large' }, { value: '3', label: 'Grid' }, { value: '4', label: 'Dense' }]} />
    <div style={{ font: 'var(--type-body-sm)', fontSize: 13, color: 'var(--text-muted)', marginTop: 16 }}>Dark mode is coming soon.</div>
  </ProfilePage>;
}
function AccountSettings({ profile, onBack }) {
  const { Input, Button } = window.BookbindingDesignSystem_bb270b;
  return <ProfilePage title="Account" onBack={onBack}>
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14 }}>
      <Input label="Email" icon="mail" defaultValue="sam.reyes@example.com" />
      <Input label="Username" icon="at-sign" defaultValue={profile.handle} hint="Friends can find you with this" />
    </div>
    <SettingsGroup title="Sign-in">
      <SettingsRow icon="key-round" label="Change password" onClick={() => {}} />
      <SettingsRow icon="smartphone" label="Face ID" value="On" onClick={() => {}} last />
    </SettingsGroup>
    <SettingsGroup title="Your data">
      <SettingsRow icon="download" label="Export library (CSV)" onClick={() => {}} />
      <SettingsRow icon="upload" label="Import from Goodreads" onClick={() => {}} last />
    </SettingsGroup>
    <SettingsGroup>
      <SettingsRow icon="trash-2" label="Delete account" danger onClick={() => {}} last />
    </SettingsGroup>
  </ProfilePage>;
}
function NotificationSettings({ onBack }) {
  const { Switch, Select } = window.BookbindingDesignSystem_bb270b;
  return <ProfilePage title="Notifications" onBack={onBack}>
    <SettingsGroup title="Games">
      <SettingsRow icon="brain" label="Daily trivia is live"><Switch defaultChecked /></SettingsRow>
      <SettingsRow icon="flame" label="Streak at risk"><Switch defaultChecked /></SettingsRow>
      <SettingsRow icon="trophy" label="Someone passed you" last><Switch /></SettingsRow>
    </SettingsGroup>
    <SettingsGroup title="Community">
      <SettingsRow icon="message-circle" label="Group messages"><Switch defaultChecked /></SettingsRow>
      <SettingsRow icon="heart" label="Likes & comments"><Switch defaultChecked /></SettingsRow>
      <SettingsRow icon="user-plus" label="Friend requests" last><Switch defaultChecked /></SettingsRow>
    </SettingsGroup>
    <div style={{ marginTop: 22 }}><Select label="Trivia reminder time" options={['8:00 am', '12:30 pm', '6:00 pm', '9:00 pm']} defaultValue="6:00 pm" /></div>
  </ProfilePage>;
}
function PrivacySettings({ onBack }) {
  const { Radio, Switch } = window.BookbindingDesignSystem_bb270b;
  return <ProfilePage title="Privacy" onBack={onBack}>
    <div style={{ font: 'var(--type-label)', color: 'var(--text-heading)', marginBottom: 12 }}>Who can see your profile</div>
    <Radio options={['Everyone', 'Friends', 'Only me']} defaultValue="Friends" />
    <SettingsGroup title="Sharing">
      <SettingsRow icon="activity" label="Share reading activity"><Switch defaultChecked /></SettingsRow>
      <SettingsRow icon="library" label="Show my full library"><Switch defaultChecked /></SettingsRow>
      <SettingsRow icon="bar-chart-3" label="Show on group leaderboards" last><Switch defaultChecked /></SettingsRow>
    </SettingsGroup>
    <SettingsGroup>
      <SettingsRow icon="user-x" label="Blocked readers" value="0" onClick={() => {}} last />
    </SettingsGroup>
  </ProfilePage>;
}
Object.assign(window, { appearanceVars, AppearanceSettings, AccountSettings, NotificationSettings, PrivacySettings, BR_ACCENTS });
