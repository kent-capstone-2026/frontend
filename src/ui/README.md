# Bookbinding UI

React Native port of the **Bookbinding Design System** (Claude Design project
`https://claude.ai/design/p/bb270bed-95ec-409c-a787-7925f20b8de1`). The web/HTML source of truth is
checked in at [`design-system/`](../../design-system/readme.md) — read its `readme.md` for voice, visual
foundations and iconography rules before building screens.

```tsx
import { Button, Card, Text, useTheme } from "@/ui";

<Card variant="brand" shape="leaf">
  <Text variant="eyebrow" color="onBrand">Daily trivia · No. 212</Text>
  <Text variant="h2" color="onBrand">Trivia is live</Text>
  <Button variant="highlight" icon="sparkles">Play today's round</Button>
</Card>
```

## Layout of this folder

| Path | What |
|---|---|
| `theme/` | Tokens: `colors` (palette + semantic), `spacing` (4px scale, radii, leaf corners), `typography` (fonts, sizes, type roles), `effects` (shadows, stamps, grain, glass), `motion` (durations, easings). `index.ts` bundles them into `theme`, with `ThemeProvider` / `useTheme()`. |
| `fonts.ts` | `useBookbindingFonts()` — loads Young Serif, Bricolage Grotesque and IBM Plex Mono (Google Fonts substitutes; the design ships no licensed files). Called once in `app/_layout.tsx`. |
| `components/` | One file per component, grouped like the design: `actions/`, `display/`, `forms/`, `game/`, `navigation/`, `overlays/`, plus `typography/Text`. |
| `index.ts` | Barrel — import from `@/ui`. |

A gallery of every component lives at the `/ui-kit` route (`src/app/ui-kit.tsx`); run `bun run web` and open it to check changes visually.

## Components

| Component | Design source | Notes for the RN port |
|---|---|---|
| `Text` | `--type-*` roles in `tokens/typography.css` | **Intentional addition.** `variant` picks the type role; `color` takes a semantic key (`heading`, `muted`, `onBrand`, …) or any colour. Headlines use Young Serif and are never bold. |
| `Button` | `actions/Button.jsx` | Stamped pill; sinks 3px on press. Hugs its label; `fullWidth` for CTAs. |
| `IconButton` | `actions/IconButton.jsx` | `glass` is translucent paper without blur (add `expo-blur` if real blur is needed). |
| `Icon` | `actions/Icon.jsx` | Lucide via `lucide-react-native`; `name` is the kebab-case Lucide name (`"book-open"`). |
| `Avatar` | `display/Avatar.jsx` | Tone derives from the name; `shape="leaf"` for organisations; `ring` for leader/you. |
| `Badge` | `display/Badge.jsx` | Mono, uppercase, small leaf corner. |
| `BookCover` | `display/BookCover.jsx` | 2:3, Open Library cover by `isbn`, typographic fallback with grain; spine shading. |
| `Card` | `display/Card.jsx` | Colour variants carry the paper grain; `interactive`/`onPress` lifts on hover. |
| `Grain` | `--texture-grain` | Overlay that tiles `assets/textures/grain.png` (generated to mirror the CSS noise filter). |
| `ProgressBar` | `display/ProgressBar.jsx` | Animated fill (slow ease-out). |
| `Tag` | `display/Tag.jsx` | `onPress` makes it pressable; `onRemove` adds ×. |
| `VerifiedMark` | `display/VerifiedMark.jsx` | moss = author, ochre = bookstore, ink = staff. |
| `Checkbox`, `Radio`, `Switch` | `forms/*.jsx` | Controlled or uncontrolled; moss fills; spring reveals via `Animated`. |
| `Input` | `forms/Input.jsx` | Wraps `TextInput`; ink border + ochre ring on focus; `error` replaces `hint`. |
| `Select` | `forms/Select.jsx` | No native `<select>` on mobile: the field opens a bottom-sheet list in a `Modal`. `onChange(value)`. |
| `AnswerOption` | `game/AnswerOption.jsx` | `state`: idle · selected · correct · revealed · wrong · dimmed. `revealed` (the right answer when it wasn't picked) is an addition. |
| `LeaderboardRow` | `game/LeaderboardRow.jsx` | Medal ranks 1–3, ▲/▼ delta, `isYou` tint. |
| `Tabs` | `navigation/Tabs.jsx` | `segmented` or `underline` (with counts). |
| `Dialog` | `overlays/Dialog.jsx` | RN `Modal` on the warm scrim; `inline` renders the panel in place. |
| `Toast` | `overlays/Toast.jsx` | Presentational only — host/queue it yourself. |
| `Tooltip` | `overlays/Tooltip.jsx` | Hover on web, long-press on touch, or controlled `open`. Clipped by `overflow: hidden` parents. |

Not ported on purpose: the UI-kit chrome in `design-system/ui_kits/app/Chrome.jsx` (`Phone`, `StatusBar`, `TabBar`,
`Rail`, `BookTile`, `AvatarStack`, `SectionHead`, `Eyebrow`) — those belong to the screens and tab navigator, not the primitives.
`Eyebrow` is covered by `<Text variant="eyebrow">`.

## Conventions

- **Tokens over literals.** Read colours, radii, shadows and type from `useTheme()` (or the named exports). Only `lucide` icon names and copy are literals.
- **Shadows are `boxShadow` strings** (`theme.shadows.sm`, `theme.stamps.moss`). React Native ≥ 0.76 with the New Architecture and react-native-web both render them, inset shadows included.
- **Inline components hug their content** (`alignSelf: 'flex-start'`), matching the web `inline-flex`. Use `fullWidth` (Button, Tabs) or `style={{ alignSelf: 'stretch' }}` to fill.
- **`style` is the escape hatch.** Components don't take `className`; wrap them in a NativeWind `View` for layout, or register them with `cssInterop` if you want class names on them.
- **NativeWind colours** come from the same source: `tailwind.config.js` reads `theme/colors.ts`, so `bg-paper-100`, `text-bark-800`, `bg-surface-card`, `text-ink-muted`, `border-line-default`, `font-body-semibold` all resolve to the design tokens.
- **Fonts**: each weight is its own family name (`theme.font('body', 'semibold')`). Don't set `fontWeight`; it won't select a weight on native.
- **Accessibility**: every control sets a role and state; icon-only controls require `label`.

## Keeping in sync with the design

The design lives in Claude Design. To pull or push changes, run `/design-login` once in an interactive
`claude` session on this machine, then use `/design-sync` (it reads and writes project files incrementally).
The checked-in copy in `design-system/` omits only the compiled `_ds_bundle.js`.

## Layout, screen sizes and loading

- **`Screen`** is the page frame: paper background with grain, safe-area insets, a gutter that grows
  with the screen (20 / 32 / 40px) and a centred content column (`width`: `narrow` 440 · `content` 720 ·
  `wide` 1120 · `full`). `center` centres vertically, `keyboard` keeps inputs above the keyboard on iOS.
  Every screen should start with it.
- **Breakpoints** (`theme/breakpoints.ts`): phone < 600 ≤ tablet < 1024 ≤ desktop. `useBreakpoint()` gives
  the current one plus `gutter`, and `useResponsive({ phone, tablet, desktop })` picks a value. The design is
  mobile-first; wider screens get more gutter, a capped column and, where it helps, more columns.
- **Minimum supported width is 360px.** Below that nothing is tested; on web the page scrolls sideways
  instead of squashing. Components stretch or wrap above it: rows use `flexWrap`, cards and inputs
  fill their column, dialogs and the Select panel cap at 420–480px and centre on wide screens.
- **`Spinner`** is the loading indicator (sizes sm/md/lg, tones moss/clay/ink/onBrand, optional label).
  `Button` takes `loading`, which shows the spinner in place of the icon and ignores presses.
