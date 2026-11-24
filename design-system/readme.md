# Bookbinding Design System

Bookbinding is a bookworm app. Revenue comes from affiliate referrals: every book page links out to third-party retailers (physical, ebook, audio). Scan a single book every time you start or finish it, or photograph a whole physical bookshelf to build your digital library in one go. Readers form **bookworm groups** (public or private), get matched to groups via **Looking for a group**, follow **verified bookstores and authors** who run large communities, play **daily games and trivia**, and compete with friends. Think of it as a social network for bookworms.

**Product surfaces**
- **Mobile app (iOS/Android)** — the core product: library, shelf scanning, groups, daily trivia. Recreated in `ui_kits/app/`.

**Sources.** This system was created from a written brief only: *"Warm, earthy colors. Nature and down to earth look and feel. Modern but unique."* No codebase, Figma file, screenshots, logo or font files were provided. All screens, components and values here are original and should be treated as the proposed reference, not a recreation of shipped UI.

---

## Index

| Path | What |
|---|---|
| `styles.css` | Entry point — `@import`s only. Link this one file. |
| `tokens/` | `fonts.css`, `colors.css`, `typography.css`, `spacing.css` (space, radii), `effects.css` (shadows, stamps, grain, blur), `motion.css`, `base.css` (body, links, selection, focus) |
| `guidelines/` | Foundation specimen cards (Colors, Type, Spacing, Brand) |
| `components/` | React primitives, grouped: `actions/`, `forms/`, `display/`, `navigation/`, `overlays/`, `game/` |
| `ui_kits/app/` | Mobile app click-through (Home recommendations, Library, Scan, Community, Games, Trivia) |
| `thumbnail.html` | Project tile |
| `SKILL.md` | Agent-skill entry point |

## Components

- **actions/** — `Button` (primary · secondary · highlight · outline · ghost; sm/md/lg), `IconButton` (soft · primary · outline · ghost · glass), `Icon` (Lucide via CDN)
- **forms/** — `Input`, `Select`, `Checkbox`, `Radio`, `Switch`
- **display/** — `Card` (soft / leaf shape; default · sunken · outline · brand · clay · ochre), `BookCover`, `Badge`, `Tag`, `Avatar` (circle · leaf for organisations), `ProgressBar`, `VerifiedMark`
- **navigation/** — `Tabs` (segmented · underline)
- **overlays/** — `Dialog`, `Toast`, `Tooltip`
- **game/** — `AnswerOption` (idle · selected · correct · wrong · dimmed), `LeaderboardRow`

Each has `<Name>.jsx`, `<Name>.d.ts` (props), `<Name>.prompt.md` (usage). Consumers read them from the compiled bundle namespace.

**Intentional additions** beyond a standard primitive set (no source inventory existed):
- `Icon` — single wrapper so every glyph comes from one icon set at consistent size/color.
- `BookCover` — books are the core content; needs a consistent 2:3 cover with spine shading and a typographic fallback.
- `Avatar`, `LeaderboardRow`, `ProgressBar` — groups and competition are a core feature.
- `VerifiedMark` — verified authors and bookstores run large public communities; readers need to trust who they are following.
- `AnswerOption` — the daily trivia game's main interaction.

---

## CONTENT FUNDAMENTALS

**Voice:** a well-read friend at a bookshop café — warm, witty, a little literary, never precious or academic. Competitive energy is playful, not aggressive.

- **Person:** speak to the reader as **you**; the app refers to itself as **we** ("We found 5 books"). Never "the user".
- **Casing:** Sentence case everywhere — buttons, titles, tabs ("Want to read", "Play today's round"). Proper nouns and book titles keep their own casing. UPPERCASE only in mono eyebrows/badges ("DAILY TRIVIA · NO. 212").
- **Length:** buttons are 1–3 words, verb-first ("Scan shelf", "Add 5 to library", "See standings"). Helper text is one short sentence.
- **Literary nods, lightly:** occasional references reward bookworms ("who knows their Brontës from their Austens"), but never at the cost of clarity. One per screen at most.
- **Numbers are specific:** "p. 311 of 502", "Closes in 6h", "+120 points". Use numerals, not words.
- **Errors & empty states** are calm and helpful, never blame: "Not quite — it was Rebecca." / "Scans will sync later." / "Untick anything that isn't yours."
- **Celebration** is short: "Correct! +96", "Perfect round!" — exclamation marks only for wins.
- **Buying (affiliate):** every book page offers purchase links. Label buttons with the price, not "Buy now". Always show the disclosure: "Bookbinding earns a small commission when you buy through these links, at no extra cost to you." Show indie options (Bookshop.org, Libro.fm) and free library borrowing alongside the big retailers; never push hard.
- **Emoji:** not used in UI copy. Icons carry meaning instead. (Users' own group names/messages may contain emoji.)

Examples: "Your shelf, read aloud." · "Got a new shelf? Snap it and we'll add every spine." · "Good light helps. Tilted books are fine." · "Leave Sunday Readers? Your points stay on this week's board."

---

## VISUAL FOUNDATIONS

**Mood:** a sunlit reading nook — paper, moss, terracotta pots, old spines. Modern structure (clean grids, generous space, crisp type) with tactile, analog warmth (grain, stamped buttons, leaf corners).

**Color.** Warm neutrals do most of the work: **Paper** (#F6F0E4 page, #FFFCF6 cards) and **Bark** brown-blacks for ink (#211C17 headings, #2F2821 body). No pure grey or pure black anywhere. **Moss** (#4A6530) is primary — main actions, selection, reading progress. **Clay** terracotta (#B85A33) signals play and competition (trivia, underline tabs). **Ochre** (#E3B552) is reward/highlight — streaks, points, focus ring, new-item dots. **Slate** and **Berry** are supporting hues for covers, avatars and charts only. Aim for ~70% paper, 20% ink, 10% color per screen; one saturated hero surface per screen.

**Type.** *Young Serif* (display) for headlines, book titles and big numbers — single weight, slightly tight tracking. *Bricolage Grotesque* (body/UI) — quirky modern grotesque; 400 body, 600 labels/buttons. *IBM Plex Mono* for eyebrows (11px, uppercase, +0.08em), scores, timers, page counts. Headlines never bold — the serif carries weight on its own.

**Backgrounds & texture.** Flat warm paper with a subtle fractal-noise **paper grain** (`--texture-grain`) layered over page and colored hero surfaces. No gradients as backgrounds, no full-bleed photography in UI chrome. Imagery is real book covers — `BookCover isbn=…` loads them from the Open Library Covers API, with a typographic fallback if missing and users' own shelf photos.

**Imagery vibe.** Warm, natural light; slightly desaturated, golden. Avoid cool blue casts and high-gloss stock. Grain is welcome.

**Corners.** Soft by default: 12px inputs, 18px cards, 28px dialogs, pills for buttons/tags. Signature **leaf corner** (`--radius-leaf`: 22/6/22/6) for hero cards, the scan FAB, badges and tooltips — use sparingly, at most one large leaf per screen. Book covers use a flat-spine `--radius-cover` (3/7/7/3).

**Cards.** Warm white (#FFFCF6) on paper, 18px radius, soft warm shadow (`--shadow-sm`), no border. Colored hero cards (moss/clay/ochre) add grain and leaf corners. Outline cards use a 1.5px ink border + hard stamp. Never colored left-border accents.

**Shadows.** Two systems: (1) **soft** warm brown shadows (`--shadow-xs…lg`) for layering; (2) the **stamp** — a hard 3px bottom ledge in a darker tone (`--stamp-moss`, `--stamp-ink`…) on pressable, game-y things (buttons, answer tiles, FAB). Inner shadow (`--shadow-inset`) only on input and progress tracks.

**Borders.** 1.5px is the standard weight. Default border is paper-300; focus/selected goes to full ink (bark-900).

**Hover.** Filled buttons lighten one step (moss-600 → moss-500); ghost/soft surfaces gain a paper-200/300 fill; interactive cards lift 2px with a larger shadow. No opacity-fade hovers.

**Press.** Stamped elements sink 3px and lose the ledge (`translateY(3px)`, shadow none) — like pressing a rubber stamp. Non-stamped icon buttons scale to .94.

**Focus.** 3px ochre ring (`--focus-shadow`); inputs also switch border to ink.

**Motion.** Quick and friendly. UI uses `--ease-out` at 160–240ms. Rewards (ticks, switches, new books, scores) use `--ease-spring` with slight overshoot. Scan sweep uses `--ease-in-out`. No long page transitions; fades + small rises (8px) for entering content.

**Transparency & blur.** Only for chrome over content: tab bar (86% paper + `--blur-glass`), glass icon buttons over camera, dialog scrim (bark at 48% + 3px blur).

**Layout.** Mobile-first, 20px gutters, 4px spacing scale. Fixed elements: status bar top, tab bar bottom with the leaf scan button raised in the center. Content scrolls between. Covers on a 3-column grid on phones.

---

## ICONOGRAPHY

- **Set:** [Lucide](https://lucide.dev) — 24px grid, 2px stroke, rounded caps/joins; its friendly geometric line suits the Bricolage UI font. **Substitution flag:** no icon assets were provided; Lucide is our chosen default, loaded from CDN (`lucide-static@0.469.0`) — no local copies.
- **Usage:** always via the `Icon` component (or built into Button/IconButton/Badge/Tag/Toast), tinted with `currentColor`. 20px default, 16–18 in small buttons, 24 in tab bar, 12 in badges.
- **Style rules:** outline only, never filled or duotone. Icons are ink or inherit the surrounding text color; color them (clay flame, ochre sparkles) only for reward/status meaning.
- **Core glyphs:** `library`, `book-open`, `scan-line`, `camera`, `users`, `trophy`, `flame` (streaks), `sparkles` (points), `timer`, `brain` (trivia), `leaf`, `bookmark`, `search`, `check`, `x`.
- **Emoji:** not used. **Unicode as icons:** only ▲/▼ for leaderboard deltas.
- **Logo:** none supplied. Wherever a mark is needed, the name **Bookbinding** is set in Young Serif (ink on paper, or paper on moss). Do not invent a logo — please provide one.

---

## Fonts

Loaded from Google Fonts (`tokens/fonts.css`) as **substitutes** — no brand font files were supplied: Young Serif, Bricolage Grotesque, IBM Plex Mono. Replace with licensed files + `@font-face` when available.
