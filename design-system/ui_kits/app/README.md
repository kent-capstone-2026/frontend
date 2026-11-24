# Bookbinding mobile app — UI kit

Click-through recreation of the core iOS app (390×844). Open `index.html`.

**Tabs:** Home · Library · (Scan) · Community · Games

**Flows**
- **Home → recommendations.** "Your next read" hero shows the top pick with match %, a "Because…" reason, friends who read it, and a "Why?" breakdown of the three ranking signals (similar to books you finished, loved in your groups, topics you ace in trivia). Taste chips re-rank; "Not for me" removes the pick and promotes the next; "Want to read" adds it to Library. "More picks" rail and "Popular in your groups" rail below.
- **Scan.** Leaf FAB opens the camera in **Book** mode (default): scan a cover/barcode → choose Reading / Finished / Want to read → rate + share to feed → logged. Switch to **Shelf** mode to snap a whole shelf → review detected books → add all.
- **Community** — a bookworm social network. Tabs: Feed · Groups · Following · Friends.
  - **Looking for a group:** set tastes, pace, size, vibe, online/near me + "Notify me" → searching state → ~5s later a match notification (toast with View) and a "Matched for you" card with fit % and reasons → Request to join.
  - **Group privacy:** New group / group settings (gear) → Public (join instantly) or Private (request to join, approve/decline requests, or invite-only). Join buttons become Join / Request → Joined / Requested.
  - **Verified bookstores & authors:** `VerifiedMark` next to names (ochre = bookstore, moss = author), leaf avatars for stores. Page: banner, follow, posts, events (RSVP), their large community groups, staff picks / books with Get it links. Their posts and events appear in the feed.
  - **Group channels (Discord-style):** group → Channels tab. Upcoming meetings (RSVP, schedule audio/video meetings with day/time/chapter/repeat), text channels (# general, spoiler channels behind a warning, recommendations…), audio rooms (live speakers with talking ring, mute, raise hand), video rooms (tile grid, mic/camera toggles, timer). Minimise a room to keep a "Connected" bar while you chat. + adds text/audio/video channels. Book club tab shows the next meeting with Join now.
  - **Posting:** "What's on your mind?" card + Photo / Book / Passage / Poll shortcuts, and a floating pen button on the feed. Composer: free text (500 chars), audience (Everyone / Friends / a group), up to 4 photos (placeholder tiles), tag a book with optional star rating, passage with page number, poll (2–4 options), spoiler toggle. Posts render with blurred spoilers, live-voting polls and tappable book chips.
  - **Comments:** every post shows its top comment + "View all N comments"; the comment icon opens the post page with a threaded discussion (Top / Newest, likes, Reply with @mention, author tag on the poster's replies) and a comment bar.
  - **Your posts & comments:** Profile → "Your posts" (everything you've posted, new posts included) and "Your comments" (each comment/reply with the post it was on; tap to jump to it, highlighted).
  - **Basics:** Feed (post a line, like, save books from posts) · Groups (your groups → group detail with Board / Discussion / Book club; discover + join) · Friends (currently reading + invite code).
- **Profile** (avatar, top-right of Home). Profile card (banner, avatar, title, bio, stats), pinned favourites, reading goal. **Edit profile**: avatar colour, banner, name, username, bio, displayed title, pinned books (max 3). **App appearance**: accent colour (moss/clay/slate/berry/bark, applied live across the app), paper grain, real covers, reduce motion, library grid density — persisted. **Account**, **Notifications**, **Privacy** settings.
- **Book page** (tap any cover/title — Home hero or "Get it", rails, Library, feed, book club "Get a copy"). Cover, rating, friends who read it, blurb, then **Get this book**: format picker (Hardcover / Paperback / Ebook / Audio) → retailer offers sorted by price with referral buttons, "Best price" + "Indie pick" badges, affiliate disclosure, free library borrow. Sticky bar: Save + "Buy · from $X".
- **Games.** Streak week + today's rounds per group → trivia → score → Sunday Readers standings.

| File | Contents |
|---|---|
| Chrome.jsx | Phone, StatusBar, TabBar, Eyebrow, SectionHead, Rail, BookTile, AvatarStack |
| HomeScreen.jsx | Continue reading, recommendation hero + rails, trivia teaser |
| LibraryScreen.jsx | Currently-reading hero, shelf tabs, cover grid |
| ScanScreen.jsx | Viewfinder placeholder, sweep, results checklist |
| CommunityScreen.jsx | Feed, groups, discover, friends, invite |
| Social.jsx | Verified, PageName, PageAvatar, PrivacyBadge, JoinButton, PageScreen (store/author), EventCard |
| GroupSetup.jsx | LfgScreen (matching prefs), GroupConfig (create/settings, privacy, requests) |
| data-social.js | Pages, events, page posts, LFG options, match, requests |
| Comments.jsx | PostDetail (post + threaded comments + reply bar), CommentRow |
| Composer.jsx | Post composer, PostBody (photos, poll, passage, book chip, spoiler blur) |
| Channels.jsx | Channel list, text chat, AudioRoom, VideoRoom, ConnectedBar, NewChannel + Schedule sheets |
| GroupScreen.jsx | Group detail: board, discussion chat, book club |
| GamesScreen.jsx | Streak, today's rounds |
| TriviaScreen.jsx | Timed questions, AnswerOption reveal, score |
| BookScreen.jsx | Book detail + affiliate purchase options |
| ProfileScreen.jsx | Profile, edit look, ProfilePage/SettingsGroup/SettingsRow |
| SettingsScreens.jsx | Appearance (live accent via CSS var overrides), Account, Notifications, Privacy |
| data.js | Sample books (real ISBNs), recs, groups, feed, messages |

**Covers** are real, loaded by ISBN from the Open Library Covers API (`BookCover isbn`). If a cover is missing, the typographic fallback shows.

No product screenshots or code were provided; these screens were designed from the brief. The camera view is a placeholder.
