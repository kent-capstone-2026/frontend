2:3 book cover with spine shading. Pass `isbn` to load the real cover from Open Library; the typographic cover in `tone` shows while it loads or if no cover exists.
```jsx
<BookCover isbn="9780393635522" title="The Overstory" author="Richard Powers" tone="slate" size="lg" />
<BookCover src={coverUrl} size="sm" />
```
- Always pass title/author/tone as well — they make the fallback and the aria-label.
- Under 80px wide the fallback hides its text (color block only).
