import { File as LocalFile } from "expo-file-system";
import { Platform } from "react-native";
import { API_URL, getAccessToken, refreshSession } from "@/auth/session";

import { invalidateCache, readCached } from "@/cache";

export { API_URL };

function read<T>(path: string, maxAge?: number): Promise<T> {
  return readCached(path, async () => (await request(path)).json() as Promise<T>, maxAge);
}

export type Book = {
  open_library_key: string;
  book_name: string;
  authors: string[];
  first_publish_year: number | null;
  cover_url: string | null;
};

/**
 * Fetch from the API as the signed-in user. Every route except /auth/* requires a
 * token; on a 401 the session is refreshed once and the call retried, and if that
 * fails the app is signed out (AuthProvider listens for it).
 */
async function request(path: string, init?: RequestInit, retry = true): Promise<Response> {
  const headers = new Headers(init?.headers);
  const token = getAccessToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status === 401 && retry) {
    const user = await refreshSession();
    if (user) return request(path, init, false);
  }
  if (!response.ok) {
    const detail = await response.json().then((j) => j.detail).catch(() => null);
    throw new Error(typeof detail === "string" ? detail : `Request failed (${response.status})`);
  }
  if (init?.method && init.method !== "GET") invalidateCache();
  return response;
}

export async function searchBooks(title: string): Promise<Book[]> {
  return read(`/books/search?title=${encodeURIComponent(title)}`);
}

// `query` is the search the book came from; the backend only saves books it returned.
export async function saveBook(
  query: string,
  openLibraryKey: string,
): Promise<void> {
  await request("/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, open_library_key: openLibraryKey }),
  });
}

// --- Barcode scans --------------------------------------------------------------------------

/** Upload photos of book barcodes; the scan comes back already `ready` for review. */
export async function createBarcodeScan(photos: UploadPhoto[]): Promise<Scan> {
  const form = new FormData();
  for (const photo of photos) form.append("photos", await filePart(photo), photo.name);
  const response = await request("/scans/barcode", { method: "POST", body: form });
  return response.json();
}

// --- Shelf scans --------------------------------------------------------------------------

export type ScanStatus = "queued" | "processing" | "ready" | "failed" | "cancelled" | "expired";
export type MatchState = "matched" | "needs_review" | "not_found";

export type Candidate = {
  open_library_key: string;
  book_name: string;
  authors: string[];
  first_publish_year: number | null;
  cover_url: string | null;
  /** 0-100, how well it fits what was read off the shelf */
  score: number | null;
};

export type ScanItem = {
  id: number;
  position: number;
  photo_index: number;
  shelf: number | null;
  title: string;
  authors: string[];
  /** What was printed on the book, as the model read it */
  raw_text: string | null;
  confidence: "high" | "medium" | "low";
  /** read: text seen on the book; inferred: from series/cover context; hidden: text obscured */
  source: "read" | "inferred" | "hidden";
  kind: "spine" | "flat" | "face" | null;
  isbn: string | null;
  notes: string | null;
  out_of_frame: boolean;
  match_state: MatchState;
  match_score: number | null;
  selected_key: string | null;
  candidates: Candidate[];
  removed: boolean;
  added_to_shelf: boolean;
};

/** What the app may show while a scan runs; cost and totals never leave the server. */
export type ScanMeter = {
  rounds: number;
  crop_calls: number;
  /** Tokens in the conversation the model read in its latest round */
  context_tokens: number;
  seconds: number;
};

export type Scan = {
  id: string;
  status: ScanStatus;
  /** "photos": a shelf read by the vision model; "audible": an imported Audible library; "barcodes": ISBN barcodes read from photos */
  source: ScanSource;
  photos: { width: number; height: number }[];
  error: string | null;
  /** What the worker is doing right now (while processing); mostly written by the model itself */
  progress: string | null;
  /** 1 = next to be read; only while queued */
  queue_position: number | null;
  /** Worker processes alive right now; 0 means nothing moves until one starts */
  readers_online: number;
  meter: ScanMeter | null;
  created_at: string;
  /** When the current attempt began; null while queued */
  started_at: string | null;
  finished_at: string | null;
  confirmed_at: string | null;
  items: ScanItem[];
};

export type ScanSource = "photos" | "audible" | "barcodes";

export type ScanSummary = {
  id: string;
  status: ScanStatus;
  source: ScanSource;
  photo_count: number;
  item_count: number;
  created_at: string;
  confirmed_at: string | null;
};

export type LibraryItem = {
  id: number;
  book_name: string;
  authors: string[];
  first_publish_year: number | null;
  cover_url: string | null;
  open_library_key: string | null;
  custom: boolean;
  /** Imported from a digital library (Audible). */
  digital: boolean;
  favourite: boolean;
  reading_progress: ReadingProgress;
  /** How far through (0-100) when known, and from where: "manual" or e.g. "audible". */
  progress_percent: number | null;
  progress_source: string | null;
  added_at: string;
};

export type ReadingProgress = "not_started" | "just_started" | "halfway" | "almost_finished" | "done";

/** A photo ready to upload: a local file URI on native, a blob/data URL on web. */
export type UploadPhoto = { uri: string; name: string; type: string };

async function filePart(photo: UploadPhoto): Promise<Blob> {
  if (Platform.OS === "web") {
    const blob = await (await fetch(photo.uri)).blob();
    return new File([blob], photo.name, { type: photo.type });
  }
  // Expo's fetch builds the upload itself and does not accept React Native's {uri, name, type}
  // file parts ("Unsupported FormDataPart implementation"). It takes anything that has a name,
  // a type and a bytes() method, so the file is read from disk when the request is sent.
  return { name: photo.name, type: photo.type, bytes: () => new LocalFile(photo.uri).bytes() } as unknown as Blob;
}

/** Upload shelf photos; the scan comes back queued and is read by the worker. */
export async function createScan(photos: UploadPhoto[]): Promise<Scan> {
  const form = new FormData();
  for (const photo of photos) form.append("photos", await filePart(photo), photo.name);
  const response = await request("/scans", { method: "POST", body: form });
  return response.json();
}

export async function getScan(id: string): Promise<Scan> {
  return read(`/scans/${id}`, 0);
}

export async function listScans(): Promise<ScanSummary[]> {
  return read("/scans", 0);
}

// --- Audible -----------------------------------------------------------------------------------
// The account is linked by signing in on Amazon's own page; the API registers Bookbinding as an
// Audible device on the account and keeps the tokens. An import is a scan with source "audible".

export type AudibleCountry = { code: string; name: string };

export type AudibleAccount = {
  country_code: string;
  country: string;
  customer_name: string | null;
  linked_at: string;
  last_import_at: string | null;
};

export type AudibleLinkStart = { state: string; login_url: string; expires_in: number };

function json(body: unknown): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export async function listAudibleCountries(): Promise<AudibleCountry[]> {
  return read("/audible/countries");
}

export async function getAudibleAccount(): Promise<AudibleAccount | null> {
  return read("/audible/account");
}

export async function startAudibleLink(country_code: string): Promise<AudibleLinkStart> {
  return (await request("/audible/link/start", json({ country_code }))).json();
}

/** `redirect_url` is the Amazon address the sign-in ended on (…/ap/maplanding?openid.oa2.authorization_code=…). */
export async function completeAudibleLink(state: string, redirect_url: string): Promise<AudibleAccount> {
  return (await request("/audible/link/complete", json({ state, redirect_url }))).json();
}

export async function disconnectAudible(): Promise<void> {
  await request("/audible/account", { method: "DELETE" });
}

/** Queue an import of the linked library; follow it on /scan/[id] like any scan. */
export async function importAudible(): Promise<Scan> {
  return (await request("/audible/import", { method: "POST" })).json();
}

/** Shelf entries whose listening progress changed, and how many came from Audible. */
export type AudibleSync = { updated: number; linked: number };

/** Update how far through each imported audiobook you are; only ever moves progress forward. */
export async function syncAudible(): Promise<AudibleSync> {
  return (await request("/audible/sync", { method: "POST" })).json();
}

export async function cancelScan(id: string): Promise<Scan> {
  return (await request(`/scans/${id}/cancel`, { method: "POST" })).json();
}

/** Throw a scan away: photos, found books and the record. Books already on the shelf stay. */
export async function deleteScan(id: string): Promise<void> {
  await request(`/scans/${id}`, { method: "DELETE" });
}

export type ItemPatch = {
  title?: string;
  authors?: string[];
  /** Send `choose: true` with `selected_key` (or null for "none of these") to pick a candidate. */
  choose?: boolean;
  selected_key?: string | null;
  removed?: boolean;
};

export async function updateScanItem(scanId: string, itemId: number, patch: ItemPatch): Promise<ScanItem> {
  const response = await request(`/scans/${scanId}/items/${itemId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  return response.json();
}

export type ConfirmResult = { added: number; already_owned: number; custom: number; skipped: number };

export async function confirmScan(scanId: string, options: { item_ids?: number[]; add_unmatched_as_custom?: boolean } = {}): Promise<ConfirmResult> {
  const response = await request(`/scans/${scanId}/confirm`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });
  return response.json();
}

export async function listLibrary(): Promise<LibraryItem[]> {
  return read("/library");
}

/** Remove every book from the shelf (demo convenience). Returns how many were removed. */
export async function clearLibrary(): Promise<{ removed: number }> {
  return (await request("/library", { method: "DELETE" })).json();
}

export async function lookupIsbn(isbn: string): Promise<Book[]> {
  return read(`/books/isbn/${encodeURIComponent(isbn)}`);
}

/** Add a book picked from a search. Adding one already on the shelf returns the existing entry. */
// `query` is the search the book came from; leave it out for a book already imported, such as
// one opened on its book page.
export async function addToLibrary(
  openLibraryKey: string,
  options: { query?: string; readingProgress?: ReadingProgress } = {},
): Promise<LibraryItem> {
  const response = await request("/library", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      open_library_key: openLibraryKey,
      query: options.query,
      reading_progress: options.readingProgress,
    }),
  });
  return response.json();
}

/** Your own percentage (0-100), which also sets the shelf; null clears it, letting a linked
 * Audible account keep it up to date again. */
export async function setReadingProgress(id: number, percent: number | null): Promise<LibraryItem> {
  return (await request(`/library/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ progress_percent: percent }) })).json();
}

/** Move a book to another shelf. */
export async function updateLibraryEntry(id: number, readingProgress: ReadingProgress): Promise<LibraryItem> {
  const response = await request(`/library/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reading_progress: readingProgress }),
  });
  return response.json();
}

export type BuyLink = {
  format: "hardcover" | "paperback" | "ebook" | "audio" | "library";
  retailer: string;
  note: string;
  url: string;
  indie: boolean;
};

export type BookPage = {
  open_library_key: string;
  book_name: string;
  authors: string[];
  first_publish_year: number | null;
  cover_url: string | null;
  description: string | null;
  subjects: string[];
  /** The user's shelf entry for this book, if it is in their library. */
  library_entry: LibraryItem | null;
  /** The user's own stars for it (1-5), if they have rated it. */
  my_rating: number | null;
  buy_links: BuyLink[];
};

/** A book page by Open Library work id ("OL893414W", without "/works/"). */
export async function getBookPage(workId: string): Promise<BookPage> {
  return read(`/books/works/${encodeURIComponent(workId)}`);
}

/** The signed-in user's stars for a book (1-5), or null to take them back. */
export async function rateBook(workId: string, rating: number | null): Promise<void> {
  await request(`/books/works/${encodeURIComponent(workId)}/rating`, { ...json({ rating }), method: "PUT" });
}

/** Add a book Open Library doesn't have, from a typed title and author. */
export async function addCustomBook(bookName: string, author: string): Promise<LibraryItem> {
  const response = await request("/library/custom", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ book_name: bookName, author }),
  });
  return response.json();
}

export async function removeFromLibrary(id: number): Promise<void> {
  await request(`/library/${id}`, { method: "DELETE" });
}

export type ProfileSettings = {
  name: string;
  username: string;
  bio: string;
  title: string;
  avatar_tone: "moss" | "clay" | "ochre" | "slate" | "berry";
  banner: string;
  /** Friends see the book you are on only when this is on. */
  share_reading: boolean;
  photo: string | null;
};

export function getProfile(fresh = false): Promise<ProfileSettings> {
  return read("/profile", fresh ? 0 : undefined);
}

export async function saveProfile(profile: Omit<ProfileSettings, "photo">): Promise<ProfileSettings> {
  return (await request("/profile", { ...json(profile), method: "PUT" })).json();
}

export async function saveProfilePhoto(uri: string): Promise<ProfileSettings> {
  const body = new FormData();
  body.append("photo", await filePart({ uri, name: "avatar.jpg", type: "image/jpeg" }), "avatar.jpg");
  return (await request("/profile/photo", { method: "PUT", body })).json();
}

export async function removeProfilePhoto(): Promise<void> {
  await request("/profile/photo", { method: "DELETE" });
}

export async function setFavourite(id: number, favourite: boolean): Promise<LibraryItem> {
  return (await request(`/library/${id}`, { ...json({ favourite }), method: "PATCH" })).json();
}

// --- Trivia ---------------------------------------------------------------------------------

export type TriviaRoundStatus = "open" | "in_progress" | "done" | "closed";

export type TriviaRound = {
  id: number;
  topic: string;
  title: string;
  question_count: number;
  status: TriviaRoundStatus;
  score: number | null;
  rank: number | null;
  /** People who have finished it. */
  players: number;
  closes_in_seconds: number;
};

export type TriviaQuestion = { index: number; text: string; options: string[]; seconds: number };

export type TriviaPlay = {
  round: TriviaRound;
  /** The question to answer now; null between questions and once the round is finished. */
  question: TriviaQuestion | null;
  score: number;
  correct: number;
  answered: number;
};

export type TriviaAnswer = {
  correct: boolean;
  correct_index: number;
  points: number;
  timed_out: boolean;
  play: TriviaPlay;
};

export type TriviaHome = {
  today: string;
  streak: number;
  best_streak: number;
  /** Monday to Sunday of this week. */
  week: { day: string; played: boolean }[];
  rounds: TriviaRound[];
};

export type TriviaStanding = { rank: number; name: string; points: number; correct: number; is_you: boolean };

export type TriviaStandings = {
  round: TriviaRound;
  players: number;
  entries: TriviaStanding[];
  you: TriviaStanding | null;
};

export async function getTrivia(): Promise<TriviaHome> {
  return (await request("/trivia")).json();
}

/** Shows the next question and starts its clock on the server. */
export async function playTriviaRound(roundId: number): Promise<TriviaPlay> {
  return (await request(`/trivia/rounds/${roundId}/play`, { method: "POST" })).json();
}

/** `choice` is the option index, or null when the time ran out. */
export async function answerTrivia(roundId: number, choice: number | null): Promise<TriviaAnswer> {
  const response = await request(`/trivia/rounds/${roundId}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ choice }),
  });
  return response.json();
}

export async function getTriviaStandings(roundId: number): Promise<TriviaStandings> {
  return (await request(`/trivia/rounds/${roundId}/standings`)).json();
}

// --- Community ------------------------------------------------------------------------------
// Readers follow each other (both ways = friends) and share posts. Photo paths come back
// relative to the API; `apiAsset` makes them loadable.

/** An API-relative path such as a photo's, as a full URL. */
export function apiAsset(path: string | null | undefined): string | undefined {
  return path ? `${API_URL}${path}` : undefined;
}

export type AvatarTone = ProfileSettings["avatar_tone"];

export type Reader = {
  id: string;
  name: string;
  username: string | null;
  avatar_tone: AvatarTone;
  photo: string | null;
  /** You follow them / they follow you; both means friends. */
  following: boolean;
  follows_you: boolean;
};

export type Friend = Reader & {
  /** They let friends see what they are reading. */
  reading_shared: boolean;
  reading: {
    book_name: string;
    authors: string[];
    cover_url: string | null;
    open_library_key: string | null;
    reading_progress: ReadingProgress;
    progress_percent: number | null;
  } | null;
};

export type PostKind = "text" | "photo" | "book" | "passage" | "poll";

export type CommunityPost = {
  id: string;
  author: Reader;
  kind: PostKind;
  text: string;
  book: { open_library_key: string | null; book_name: string; authors: string[]; cover_url: string | null; first_publish_year: number | null } | null;
  rating: number | null;
  spoiler: boolean;
  photos: { url: string; width: number; height: number }[];
  poll: { options: { text: string; votes: number }[]; total: number; voted: number | null } | null;
  likes: number;
  liked: boolean;
  comments: number;
  latest_comment: { author: string; text: string } | null;
  own: boolean;
  /** Pinned to the top of the author's profile. */
  pinned: boolean;
  created_at: string;
};

export type PostComment = {
  id: string;
  author: Reader;
  text: string;
  own: boolean;
  can_delete: boolean;
  created_at: string;
  replies: PostComment[];
};

export type PostDraft = {
  kind: PostKind;
  text: string;
  openLibraryKey?: string;
  rating?: number;
  spoiler?: boolean;
  pollOptions?: string[];
  photos?: UploadPhoto[];
};

/** Your posts and those of readers you follow, newest first; `q` searches everyone's. */
export async function getFeed(options: { before?: string; q?: string } = {}): Promise<CommunityPost[]> {
  const params = new URLSearchParams();
  if (options.before) params.set("before", options.before);
  if (options.q) params.set("q", options.q);
  const query = params.toString();
  return (await request(`/community/feed${query ? `?${query}` : ""}`)).json();
}

export async function createPost(draft: PostDraft): Promise<CommunityPost> {
  const form = new FormData();
  form.append("kind", draft.kind);
  form.append("text", draft.text);
  if (draft.openLibraryKey) form.append("open_library_key", draft.openLibraryKey);
  if (draft.rating) form.append("rating", String(draft.rating));
  if (draft.spoiler) form.append("spoiler", "true");
  for (const option of draft.pollOptions ?? []) form.append("poll_options", option);
  for (const photo of draft.photos ?? []) form.append("photos", await filePart(photo), photo.name);
  return (await request("/community/posts", { method: "POST", body: form })).json();
}

/** What a reader is reading, as profiles and friends lists show it. */
export type ReadingNow = NonNullable<Friend["reading"]>;

export type ReaderProfile = {
  reader: Reader;
  bio: string;
  title: string;
  banner: string;
  is_me: boolean;
  /** Their current book: always on your own profile, and on friends' when they share it. */
  reading: ReadingNow | null;
  /** This calendar year's goal; `target` is null until they set one. */
  goal: { year: number; target: number | null; finished: number };
  /** Pinned first, most recently pinned on top; then the newest of the rest. */
  pinned: CommunityPost[];
  posts: CommunityPost[];
  post_count: number;
};

/** A reader's profile; "me" for your own. */
export async function getReaderProfile(id: string): Promise<ReaderProfile> {
  return (await request(`/community/profiles/${encodeURIComponent(id)}`)).json();
}

/** More of a reader's posts, newest first; pinned ones are on the profile already. */
export async function getReaderPosts(id: string, before?: string): Promise<CommunityPost[]> {
  return (await request(`/community/profiles/${encodeURIComponent(id)}/posts${before ? `?before=${before}` : ""}`)).json();
}

/** Pin your post to the top of your profile (up to three), or unpin it. */
export async function setPinned(id: string, pinned: boolean): Promise<CommunityPost> {
  return (await request(`/community/posts/${id}/pin`, { method: pinned ? "PUT" : "DELETE" })).json();
}

/** This year's reading goal: books to finish, or null to clear it. */
export async function setReadingGoal(target: number | null): Promise<void> {
  await request("/profile/goal", { ...json({ target }), method: "PUT" });
}

export async function deletePost(id: string): Promise<void> {
  await request(`/community/posts/${id}`, { method: "DELETE" });
}

export async function setLiked(id: string, liked: boolean): Promise<CommunityPost> {
  return (await request(`/community/posts/${id}/like`, { method: liked ? "PUT" : "DELETE" })).json();
}

export async function votePoll(id: string, option: number): Promise<CommunityPost> {
  return (await request(`/community/posts/${id}/vote`, { ...json({ option }), method: "PUT" })).json();
}

export async function getComments(postId: string): Promise<PostComment[]> {
  return (await request(`/community/posts/${postId}/comments`)).json();
}

/** `parentId` replies to a comment; replies to replies join the same thread. */
export async function addComment(postId: string, text: string, parentId?: string): Promise<PostComment> {
  return (await request(`/community/posts/${postId}/comments`, json({ text, parent_id: parentId ?? null }))).json();
}

export async function deleteComment(id: string): Promise<void> {
  await request(`/community/comments/${id}`, { method: "DELETE" });
}

/** Readers by name or username; without `q`, readers you might follow. */
export async function findReaders(q?: string): Promise<Reader[]> {
  return (await request(`/community/readers${q ? `?q=${encodeURIComponent(q)}` : ""}`)).json();
}

export async function getFollowing(): Promise<Reader[]> {
  return (await request("/community/following")).json();
}

export async function getFriends(): Promise<Friend[]> {
  return (await request("/community/friends")).json();
}

export async function setFollowing(userId: string, follow: boolean): Promise<Reader> {
  return (await request(`/community/follows/${userId}`, { method: follow ? "PUT" : "DELETE" })).json();
}

// --- Recommendations ---

/** The book of the reader's own that a pick is closest to. */
export type PickReason = {
  open_library_key: string;
  book_name: string;
  /** "loved": they rated it highly or pinned it. "shelf": it is in their library. "rated": they gave it stars without shelving it. */
  kind: "loved" | "shelf" | "rated";
};

export type BookPick = Book & {
  /** Predicted enjoyment, 0-100. Null on the most-liked list, which is the same for everyone. */
  match: number | null;
  reason: PickReason | null;
};

export type BookPicks = {
  /** "personal": worked out from this reader's shelf. "popular": the most-liked books, because their shelf is too small to go on. */
  mode: "personal" | "popular";
  picks: BookPick[];
  /** How many books the reader has, how many of those we have reading data for, and how many we need before picks are personal. */
  own: number;
  known: number;
  needed: number;
};

/** The path the home screen's picks are cached under. */
export const PICKS_PATH = "/recommendations?limit=20";

export async function listPicks(fresh = false): Promise<BookPicks> {
  return read(PICKS_PATH, fresh ? 0 : undefined);
}

/** "Not for me": the book is never recommended to this reader again. `workId` is like "OL893414W". */
export async function dismissPick(workId: string): Promise<void> {
  await request(`/recommendations/dismissed/${workId}`, { method: "PUT" });
}

/** Forget every "Not for me". */
export async function resetPicks(): Promise<void> {
  await request("/recommendations/dismissed", { method: "DELETE" });
}

// --- Discover: best seller charts for the home screen ---------------------------------------

/** A book on one of Apple Books' charts. It has no Open Library key until it is opened. */
export type ChartBook = {
  /** Apple's id; `getChartBookWork` turns it into a book page. */
  id: string;
  /** Its place among the current books on its chart, 1 first. */
  rank: number;
  title: string;
  author: string;
  cover_url: string | null;
  summary: string | null;
  /** "2026-12-01" */
  release_date: string | null;
  /** Out within the last two weeks. */
  new: boolean;
  /** Apple's own, narrower genre: "Historical Mysteries". */
  genre: string | null;
};

export type ChartShelf = { slug: string; name: string; books: ChartBook[] };

export type Discover = {
  /** This week's and last week's releases that are already selling. */
  new_releases: ChartBook[];
  top: ChartBook[];
  genres: ChartShelf[];
  attribution: string;
};

export type ChartList = ChartShelf & { attribution: string };

/** The path the home screen's discover feed is cached under. */
export const DISCOVER_PATH = "/discover";
// The server refetches the charts every few hours; a half-hour-old copy here is as good.
const DISCOVER_MAX_AGE = 30 * 60 * 1000;

export async function getDiscover(): Promise<Discover> {
  return read(DISCOVER_PATH, DISCOVER_MAX_AGE);
}

export async function getChartList(slug: string): Promise<ChartList> {
  return read(`/discover/${encodeURIComponent(slug)}`, DISCOVER_MAX_AGE);
}

/** The Open Library work for a chart book (imported on the way), so its book page can open.
 *  Fails for a book Open Library doesn't list yet, which is common in its release week. */
export async function getChartBookWork(id: string): Promise<{ open_library_key: string }> {
  return (await request(`/discover/books/${encodeURIComponent(id)}/work`)).json();
}
