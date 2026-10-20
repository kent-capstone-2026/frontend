import React from 'react';
const TONES = {
  moss:  ['var(--moss-600)', 'var(--moss-100)'], clay: ['var(--clay-500)', 'var(--clay-50)'], ochre: ['var(--ochre-300)', 'var(--bark-900)'],
  slate: ['var(--slate-500)', 'var(--slate-100)'], berry: ['var(--berry-500)', 'var(--berry-100)'], bark: ['var(--bark-800)', 'var(--ochre-200)'],
  paper: ['var(--paper-200)', 'var(--bark-800)'],
};
const W = { xs: 44, sm: 64, md: 96, lg: 140, xl: 180 };
export function coverUrl(isbn) { return 'https://covers.openlibrary.org/b/isbn/' + isbn + '-L.jpg?default=false'; }
export function BookCover({ title, author, tone = 'moss', size = 'md', src, isbn, width, style, ...rest }) {
  const w = width || W[size] || W.md;
  const [bg, fg] = TONES[tone] || TONES.moss;
  const url = src || (isbn ? coverUrl(isbn) : null);
  const [status, setStatus] = React.useState(url ? 'loading' : 'none');
  React.useEffect(() => { setStatus(url ? 'loading' : 'none'); }, [url]);
  const showImg = url && status !== 'error';
  const small = w < 80;
  return (
    <div role="img" aria-label={title ? title + (author ? ' by ' + author : '') : 'Book cover'}
      style={{ position: 'relative', width: w, aspectRatio: '2 / 3', flex: 'none', borderRadius: 'var(--radius-cover)', overflow: 'hidden',
        background: 'var(--texture-grain), ' + bg, color: fg, boxShadow: 'var(--shadow-cover)', ...style }} {...rest}>
      {!small && status !== 'loaded' && (
        <div style={{ position: 'absolute', inset: 0, padding: Math.round(w * .1) + 'px ' + Math.round(w * .1) + 'px ' + Math.round(w * .1) + 'px ' + Math.round(w * .14) + 'px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: Math.max(11, Math.round(w * .13)), lineHeight: 1.08, textWrap: 'balance', overflow: 'hidden' }}>{title}</div>
          <div>
            <div style={{ height: 1.5, background: 'currentColor', opacity: .5, marginBottom: Math.round(w * .05) }} />
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: Math.max(8, Math.round(w * .065)), letterSpacing: '.06em', textTransform: 'uppercase', opacity: .85, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{author}</div>
          </div>
        </div>
      )}
      {showImg && <img src={url} alt="" loading="lazy" onLoad={(e) => setStatus(e.currentTarget.naturalWidth > 1 ? 'loaded' : 'error')} onError={() => setStatus('error')}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: status === 'loaded' ? 1 : 0, transition: 'opacity var(--dur-base) var(--ease-out)' }} />}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(90deg, rgba(0,0,0,.22) 0, rgba(0,0,0,.08) 3%, rgba(255,255,255,.14) 5%, rgba(255,255,255,0) 9%)' }} />
    </div>
  );
}
