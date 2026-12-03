/**
 * The community: a feed of posts by you and the readers you follow (thoughts, photos, a book
 * with stars, a passage, a poll), people to follow, and friends (readers who follow you back)
 * with what they're reading. Groups come next; until then their tab says so.
 *
 * Design: design-system/ui_kits/app/CommunityScreen.jsx
 */
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Animated, Image, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  addComment,
  addToLibrary,
  apiAsset,
  createPost,
  deleteComment,
  deletePost,
  findReaders,
  getComments,
  getFeed,
  getFollowing,
  getFriends,
  listLibrary,
  setFollowing,
  setLiked,
  votePoll,
  type CommunityPost,
  type Friend,
  type LibraryItem,
  type PostComment,
  type PostKind,
  type Reader,
} from "@/api";
import { Stars } from "@/library/Stars";
import { ProfileLink, useOpenProfile } from "@/profile/ProfileLink";
import { BookLink } from "@/library/BookLink";
import { progressOf, progressText, workId } from "@/library/shelves";
import { useProfile } from "@/profile/ProfileContext";
import { choosePhotos, type ShelfPhoto } from "@/scan/photos";
import { Avatar, BookCover, Button, Card, Checkbox, Icon, IconButton, Screen, Spinner, Tabs, Text, useTheme } from "@/ui";

type CommunitySection = "feed" | "groups" | "following" | "friends";

const FEED_PAGE = 20;
const MAX_PHOTOS = 4;
// The server keeps feed photos at 1600px; sending more is wasted upload.
const PHOTO_EDGE = 1600;

const composerPrompts: Record<PostKind, string> = {
  text: "What's on your mind?",
  photo: "Add a note about your photo…",
  book: "What did you think?",
  passage: "Share a passage you love…",
  poll: "Ask your bookish question…",
};

const kindLabels: Record<PostKind, string> = { text: "Post", photo: "Photo", book: "Book", passage: "Passage", poll: "Poll" };

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

function timeAgo(iso: string) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 7 * 86400) return `${Math.floor(seconds / 86400)}d`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function actionOf(post: CommunityPost) {
  switch (post.kind) {
    case "photo":
      return post.photos.length > 1 ? "shared photos" : "shared a photo";
    case "book":
      return post.rating ? "rated a book" : "shared a book";
    case "passage":
      return "shared a passage";
    case "poll":
      return "asked";
    default:
      return "posted";
  }
}

/** Alert.alert has no buttons on web, so ask there with the browser's own dialog. */
export function confirmAction(title: string, message: string, action: string): Promise<boolean> {
  if (Platform.OS === "web") return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  return new Promise((resolve) =>
    Alert.alert(
      title,
      message,
      [
        { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
        { text: action, style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    ),
  );
}

/** Comments and the newest of them, for updating a post after its thread changes. */
function commentSummary(threads: PostComment[]) {
  const all = threads.flatMap((c) => [c, ...c.replies]);
  const newest = all.reduce<PostComment | null>((a, c) => (!a || c.created_at > a.created_at ? c : a), null);
  return { count: all.length, latest: newest ? { author: newest.author.name, text: newest.text } : null };
}

export default function CommunityScreen() {
  const router = useRouter();
  const t = useTheme();
  const [section, setSection] = useState<CommunitySection>("feed");

  const [posts, setPosts] = useState<CommunityPost[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [followingList, setFollowingList] = useState<Reader[] | null>(null);
  const [suggestions, setSuggestions] = useState<Reader[] | null>(null);
  const [friends, setFriends] = useState<Friend[] | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [readerResults, setReaderResults] = useState<Reader[] | null>(null);

  const [saved, setSaved] = useState<string[]>([]);
  const [composer, setComposer] = useState<PostKind | null>(null);
  const [commentPost, setCommentPost] = useState<CommunityPost | null>(null);

  const loadFeed = useCallback(async (q: string) => {
    try {
      const page = await getFeed({ q: q || undefined });
      setPosts(page);
      setHasMore(page.length === FEED_PAGE);
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  const loadPeople = useCallback(async () => {
    try {
      const [followed, suggested, mutual] = await Promise.all([getFollowing(), findReaders(), getFriends()]);
      setFollowingList(followed);
      setSuggestions(suggested);
      setFriends(mutual);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  // Fresh data whenever the tab comes back into view.
  useFocusEffect(
    useCallback(() => {
      loadFeed(query);
      loadPeople();
    }, [loadFeed, loadPeople, query]),
  );

  // Search as the reader types, a moment after they stop.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!query) {
      setReaderResults(null);
      return;
    }
    let current = true;
    findReaders(query)
      .then((found) => current && setReaderResults(found))
      .catch((e) => current && setError(errorMessage(e)));
    return () => {
      current = false;
    };
  }, [query]);

  async function refresh() {
    setRefreshing(true);
    await Promise.all([loadFeed(query), loadPeople()]);
    setRefreshing(false);
  }

  async function loadMore() {
    if (!posts?.length || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await getFeed({ before: posts[posts.length - 1].id, q: query || undefined });
      setPosts([...posts, ...page]);
      setHasMore(page.length === FEED_PAGE);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoadingMore(false);
    }
  }

  const replacePost = (post: CommunityPost) => setPosts((current) => current?.map((p) => (p.id === post.id ? post : p)) ?? current);

  async function act(action: () => Promise<void>) {
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  const toggleLike = (post: CommunityPost) => act(async () => {
    // Show it straight away; the server's answer then sets the real count.
    replacePost({ ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) });
    replacePost(await setLiked(post.id, !post.liked));
  });

  const vote = (post: CommunityPost, option: number) => act(async () => replacePost(await votePoll(post.id, option)));

  const save = (post: CommunityPost) => act(async () => {
    if (!post.book?.open_library_key) return;
    await addToLibrary(post.book.open_library_key, { readingProgress: "not_started" });
    setSaved((current) => [...current, post.id]);
  });

  const remove = (post: CommunityPost) => act(async () => {
    if (!(await confirmAction("Delete this post?", "Its likes and comments go with it.", "Delete"))) return;
    await deletePost(post.id);
    setPosts((current) => current?.filter((p) => p.id !== post.id) ?? current);
  });

  const toggleFollow = (reader: Reader) => act(async () => {
    const updated = await setFollowing(reader.id, !reader.following);
    setReaderResults((current) => current?.map((r) => (r.id === updated.id ? updated : r)) ?? current);
    setSuggestions((current) => current?.map((r) => (r.id === updated.id ? updated : r)) ?? current);
    await Promise.all([loadPeople(), loadFeed(query)]);
  });

  function openSearch() {
    setSearchOpen(true);
    setSection("feed");
  }

  const searching = searchOpen && query.length > 0;

  return (
    <Screen width="full" scroll={false} contentStyle={{ flex: 1, minHeight: 0 }}>
      <View style={{ flex: 1, minHeight: 0 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Text variant="h1" numberOfLines={1} style={{ fontSize: 36, lineHeight: 40 }}>
            Community
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <IconButton
              icon={searchOpen ? "x" : "search"}
              label={searchOpen ? "Close search" : "Search posts and readers"}
              size="sm"
              onPress={() => {
                if (searchOpen) {
                  setSearchOpen(false);
                  setSearch("");
                } else openSearch();
              }}
            />
            <IconButton icon="user-plus" label="Find readers to follow" size="sm" variant="primary" onPress={() => setSection("following")} />
          </View>
        </View>

        {searchOpen ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginTop: 12,
              paddingHorizontal: 12,
              height: 42,
              borderRadius: t.radius.pill,
              backgroundColor: t.colors.surface.sunken,
            }}
          >
            <Icon name="search" size={17} color={t.colors.text.muted} />
            <TextInput
              accessibilityLabel="Search posts and readers"
              autoFocus
              value={search}
              onChangeText={setSearch}
              placeholder="Search posts and readers"
              placeholderTextColor={t.colors.text.subtle}
              style={{ flex: 1, padding: 0, color: t.colors.text.body, fontFamily: t.font("body"), fontSize: 14 }}
            />
          </View>
        ) : null}

        <Tabs
          fullWidth
          value={section}
          onChange={(value) => setSection(value as CommunitySection)}
          style={{ marginTop: 16, marginBottom: 14 }}
          items={[
            { value: "feed", label: "Feed" },
            { value: "groups", label: "Groups" },
            { value: "following", label: "Following" },
            { value: "friends", label: "Friends" },
          ]}
        />

        {error ? (
          <Card variant="outline" style={{ marginBottom: 12 }}>
            <Text color={t.colors.danger}>{error}</Text>
            <Button variant="ghost" size="sm" onPress={refresh} style={{ marginTop: 8, alignSelf: "flex-start" }}>
              Try again
            </Button>
          </Card>
        ) : null}

        <ScrollView
          style={{ flex: 1, minHeight: 0 }}
          contentContainerStyle={{ gap: 12, paddingBottom: 90 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        >
          {section === "feed" ? (
            <>
              {searching ? (
                <>
                  <Text variant="label">Readers</Text>
                  {readerResults === null ? (
                    <Spinner label="Searching readers" />
                  ) : readerResults.length ? (
                    readerResults.slice(0, 5).map((reader) => <ReaderRow key={reader.id} reader={reader} onToggle={() => toggleFollow(reader)} />)
                  ) : (
                    <Text variant="bodySm" color="muted">No readers match “{query}”.</Text>
                  )}
                  <Text variant="label" style={{ marginTop: 6 }}>Posts</Text>
                </>
              ) : (
                <ComposerCard onOpen={setComposer} />
              )}

              {posts === null ? (
                <Spinner label="Loading the feed" style={{ alignSelf: "center", marginTop: 30 }} />
              ) : posts.length === 0 ? (
                <Card padding={20} style={{ gap: 8 }}>
                  {searching ? (
                    <Text color="muted" align="center">No posts match “{query}”.</Text>
                  ) : (
                    <>
                      <Text variant="h3" align="center">Your feed is quiet</Text>
                      <Text variant="bodySm" color="muted" align="center">
                        Share what you're reading, or follow some readers to see their posts here.
                      </Text>
                      <Button size="sm" variant="outline" icon="user-plus" onPress={() => setSection("following")} style={{ alignSelf: "center", marginTop: 6 }}>
                        Find readers
                      </Button>
                    </>
                  )}
                </Card>
              ) : (
                posts.map((post) => (
                  <FeedCard
                    key={post.id}
                    post={post}
                    saved={saved.includes(post.id)}
                    onLike={() => toggleLike(post)}
                    onComment={() => setCommentPost(post)}
                    onSave={() => save(post)}
                    onVote={(option) => vote(post, option)}
                    onDelete={() => remove(post)}
                    onAuthor={() => router.push(post.own ? "/profile" : { pathname: "/profile/[id]", params: { id: post.author.id } })}
                  />
                ))
              )}
              {posts?.length && hasMore ? (
                <Button variant="ghost" loading={loadingMore} onPress={loadMore} style={{ alignSelf: "center" }}>
                  Show older posts
                </Button>
              ) : null}
            </>
          ) : null}

          {section === "groups" ? (
            <Card variant="ochre" shape="leaf" padding={18}>
              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text variant="h2" style={{ fontSize: 23 }}>Groups are on the way</Text>
                  <Text variant="bodySm" color="muted" style={{ marginTop: 4 }}>
                    Reading groups with a shared book, a board and group trivia are coming next. Until then, follow readers to see their posts.
                  </Text>
                </View>
                <Icon name="users" size={25} color={t.palette.bark[900]} />
              </View>
            </Card>
          ) : null}

          {section === "following" ? (
            <>
              <Text variant="label">Readers you follow</Text>
              {followingList === null ? (
                <Spinner label="Loading" />
              ) : followingList.length ? (
                followingList.map((reader) => <ReaderRow key={reader.id} reader={reader} onToggle={() => toggleFollow(reader)} />)
              ) : (
                <Text variant="bodySm" color="muted">You aren't following anyone yet.</Text>
              )}
              <Text variant="label" style={{ marginTop: 8 }}>Readers to discover</Text>
              {suggestions === null ? (
                <Spinner label="Loading" />
              ) : suggestions.length ? (
                suggestions.map((reader) => <ReaderRow key={reader.id} reader={reader} onToggle={() => toggleFollow(reader)} />)
              ) : (
                <Text variant="bodySm" color="muted">You're following everyone so far.</Text>
              )}
            </>
          ) : null}

          {section === "friends" ? (
            <>
              <Card variant="sunken" padding={16}>
                <Text variant="h3">Reading is better together.</Text>
                <Text variant="bodySm" color="muted" style={{ marginTop: 4 }}>
                  Friends are readers you follow who follow you back. You'll see what they're reading here.
                </Text>
                <Button size="sm" icon="search" onPress={openSearch} style={{ marginTop: 12, alignSelf: "flex-start" }}>
                  Find readers
                </Button>
              </Card>
              {friends === null ? (
                <Spinner label="Loading friends" />
              ) : friends.length ? (
                friends.map((friend) => <FriendRow key={friend.id} friend={friend} />)
              ) : (
                <Text variant="bodySm" color="muted" align="center">No friends yet.</Text>
              )}
            </>
          ) : null}
        </ScrollView>

        {section === "feed" ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Write a post"
            onPress={() => setComposer("text")}
            style={{
              position: "absolute",
              right: 2,
              bottom: 12,
              width: 56,
              height: 56,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: t.palette.clay[500],
              ...t.cornerRadius.leaf,
              boxShadow: t.stamps.clay,
            }}
          >
            <Icon name="pen-line" size={22} color={t.colors.text.onBrand} />
          </Pressable>
        ) : null}
      </View>

      <ComposerModal
        kind={composer}
        onClose={() => setComposer(null)}
        onPublished={(post) => {
          setPosts((current) => [post, ...(current ?? [])]);
          setComposer(null);
          setSection("feed");
        }}
      />
      <CommentsModal
        post={commentPost}
        onClose={() => setCommentPost(null)}
        onChanged={(count, latest) => {
          if (commentPost) setPosts((current) => current?.map((p) => (p.id === commentPost.id ? { ...p, comments: count, latest_comment: latest } : p)) ?? current);
        }}
      />
    </Screen>
  );
}

function ReaderAvatar({ reader, size }: { reader: Reader; size: number }) {
  return <Avatar name={reader.name} src={apiAsset(reader.photo)} tone={reader.avatar_tone} size={size} />;
}

function ReaderRow({ reader, onToggle }: { reader: Reader; onToggle: () => void }) {
  const detail = reader.following && reader.follows_you ? "Friend" : reader.follows_you ? "Follows you" : reader.username ? `@${reader.username}` : "Reader";
  return (
    <Card padding={14}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <ProfileLink reader={reader} style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <ReaderAvatar reader={reader} size={46} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="label" numberOfLines={1}>{reader.name}</Text>
            <Text variant="bodySm" color="muted" numberOfLines={1}>{detail}</Text>
          </View>
        </ProfileLink>
        <Button size="sm" variant={reader.following ? "ghost" : "outline"} icon={reader.following ? "check" : "plus"} onPress={onToggle}>
          {reader.following ? "Following" : "Follow"}
        </Button>
      </View>
    </Card>
  );
}

function FriendRow({ friend }: { friend: Friend }) {
  const t = useTheme();
  const reading = friend.reading;
  const id = reading ? workId(reading) : null;
  return (
    <Card padding={14}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <ProfileLink reader={friend} style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <ReaderAvatar reader={friend} size={44} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="label" numberOfLines={1}>{friend.name}</Text>
          {reading ? (
            <>
              <Text variant="bodySm" color="muted" numberOfLines={1}>
                Reading {reading.book_name} · {progressText(reading)}
              </Text>
              <View style={{ height: 5, marginTop: 7, borderRadius: t.radius.pill, backgroundColor: t.colors.surface.sunken, overflow: "hidden" }}>
                <View style={{ width: `${progressOf(reading)}%`, height: "100%", backgroundColor: t.palette.moss[500] }} />
              </View>
            </>
          ) : (
            <Text variant="bodySm" color="muted">{friend.reading_shared ? "Not reading anything right now" : "Friend"}</Text>
          )}
        </View>
        </ProfileLink>
        {reading ? (
          <BookLink workId={id ?? undefined} title={reading.book_name}>
            <BookCover title={reading.book_name} author={reading.authors[0]} src={reading.cover_url ?? undefined} width={34} />
          </BookLink>
        ) : null}
      </View>
    </Card>
  );
}

function ComposerCard({ onOpen }: { onOpen: (kind: PostKind) => void }) {
  const { profile } = useProfile();
  const t = useTheme();
  const shortcuts: Array<{ kind: PostKind; label: string; icon: string; color: string }> = [
    { kind: "photo", label: "Photo", icon: "image", color: t.palette.slate[500] },
    { kind: "book", label: "Book", icon: "book-open", color: t.palette.moss[600] },
    { kind: "passage", label: "Passage", icon: "quote", color: t.palette.clay[500] },
    { kind: "poll", label: "Poll", icon: "chart-no-axes-column-increasing", color: t.palette.ochre[500] },
  ];

  return (
    <Card padding={12}>
      <Pressable accessibilityRole="button" accessibilityLabel="Write a post" onPress={() => onOpen("text")} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Avatar name={profile.name} src={profile.photo} tone={profile.avatarTone} size={36} />
        <View style={{ flex: 1, height: 40, justifyContent: "center", paddingHorizontal: 14, borderRadius: 999, backgroundColor: t.colors.surface.sunken }}>
          <Text variant="bodySm" color="muted">What’s on your mind?</Text>
        </View>
      </Pressable>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
        {shortcuts.map((shortcut) => (
          <Pressable
            key={shortcut.kind}
            accessibilityRole="button"
            onPress={() => onOpen(shortcut.kind)}
            style={{ minHeight: 36, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingHorizontal: 3 }}
          >
            <Icon name={shortcut.icon} size={17} color={shortcut.color} />
            <Text variant="label" style={{ fontSize: 13 }}>{shortcut.label}</Text>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

function Photos({ photos }: { photos: CommunityPost["photos"] }) {
  const t = useTheme();
  if (photos.length === 1) {
    const [photo] = photos;
    return (
      <Image
        source={{ uri: apiAsset(photo.url) }}
        accessibilityLabel="Photo"
        style={{ width: "100%", aspectRatio: Math.max(0.75, photo.width / photo.height), borderRadius: t.radius.md, backgroundColor: t.colors.surface.sunken }}
      />
    );
  }
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {photos.map((photo) => (
        <Image
          key={photo.url}
          source={{ uri: apiAsset(photo.url) }}
          accessibilityLabel="Photo"
          style={{ width: "48.5%", aspectRatio: 1, borderRadius: t.radius.md, backgroundColor: t.colors.surface.sunken }}
        />
      ))}
    </View>
  );
}

function Poll({ poll, onVote }: { poll: NonNullable<CommunityPost["poll"]>; onVote: (option: number) => void }) {
  const t = useTheme();
  const showResults = poll.voted !== null;
  return (
    <View style={{ gap: 7 }}>
      {poll.options.map((option, index) => {
        const share = poll.total ? Math.round((option.votes / poll.total) * 100) : 0;
        const mine = poll.voted === index;
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityState={{ selected: mine }}
            accessibilityLabel={showResults ? `${option.text}, ${share}%` : `Vote ${option.text}`}
            onPress={() => !mine && onVote(index)}
            style={{ minHeight: 42, justifyContent: "center", borderRadius: t.radius.md, borderWidth: 1, borderColor: mine ? t.palette.moss[600] : t.colors.border.default, overflow: "hidden" }}
          >
            {showResults ? <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${share}%`, backgroundColor: mine ? t.palette.moss[100] : t.colors.surface.sunken }} /> : null}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12 }}>
              <Text variant="bodySm" style={{ flex: 1 }}>{option.text}</Text>
              {mine ? <Icon name="check" size={15} color={t.palette.moss[700]} /> : null}
              {showResults ? <Text variant="label" style={{ fontSize: 13 }}>{share}%</Text> : null}
            </View>
          </Pressable>
        );
      })}
      <Text variant="eyebrow" color="subtle" style={{ textTransform: "none", letterSpacing: 0 }}>
        {poll.total} vote{poll.total === 1 ? "" : "s"}{showResults ? " · tap another option to change your vote" : ""}
      </Text>
    </View>
  );
}

export function FeedCard({
  post,
  saved,
  onLike,
  onComment,
  onSave,
  onVote,
  onDelete,
  onPin,
  onAuthor,
  showPinned = false,
}: {
  post: CommunityPost;
  saved: boolean;
  onLike: () => void;
  onComment: () => void;
  onSave: () => void;
  onVote: (option: number) => void;
  onDelete: () => void;
  /** Pin or unpin it on your profile; only offered for your own posts. */
  onPin?: () => void;
  /** Open the author's profile from their name or picture. */
  onAuthor?: () => void;
  /** Mark pinned posts, as a profile does; the feed doesn't. */
  showPinned?: boolean;
}) {
  const t = useTheme();
  const [revealed, setRevealed] = useState(false);
  const hidden = post.spoiler && !revealed && !post.own;
  const bookId = post.book ? workId(post.book) : null;
  const body = post.kind === "passage" ? `“${post.text}”` : post.text;

  return (
    <Card padding={16} style={{ gap: 12 }}>
      {showPinned && post.pinned ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: -4 }}>
          <Icon name="pin" size={13} color={t.colors.text.muted} />
          <Text variant="eyebrow">Pinned</Text>
        </View>
      ) : null}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Pressable
          accessibilityRole={onAuthor ? "link" : undefined}
          accessibilityLabel={onAuthor ? `Open ${post.own ? "your" : `${post.author.name}'s`} profile` : undefined}
          disabled={!onAuthor}
          onPress={onAuthor}
          style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 10 }}
        >
          <ReaderAvatar reader={post.author} size={36} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="bodySm" numberOfLines={1}>
              <Text variant="label">{post.own ? "You" : post.author.name}</Text>
              <Text variant="bodySm" color="muted"> {actionOf(post)}</Text>
            </Text>
            <Text variant="eyebrow" color="subtle" style={{ marginTop: 2, textTransform: "none", letterSpacing: 0 }}>
              {timeAgo(post.created_at)}
            </Text>
          </View>
        </Pressable>
        {post.own && onPin ? (
          <IconButton icon={post.pinned ? "pin-off" : "pin"} label={post.pinned ? "Unpin from profile" : "Pin to profile"} variant="ghost" size="sm" onPress={onPin} />
        ) : null}
        {post.own ? <IconButton icon="trash" label="Delete post" variant="ghost" size="sm" onPress={onDelete} /> : null}
      </View>

      {hidden ? (
        <Pressable accessibilityRole="button" onPress={() => setRevealed(true)} style={{ padding: 14, borderRadius: t.radius.md, backgroundColor: t.colors.surface.sunken }}>
          <Text variant="label">Contains spoilers</Text>
          <Text variant="bodySm" color="link">Show anyway</Text>
        </Pressable>
      ) : post.book && post.kind === "book" ? (
        <View style={{ flexDirection: "row", gap: 14 }}>
          <BookLink workId={bookId ?? undefined} title={post.book.book_name}>
            <BookCover title={post.book.book_name} author={post.book.authors[0]} src={post.book.cover_url ?? undefined} width={72} />
          </BookLink>
          <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
            <Text variant="label" style={{ fontSize: 15, lineHeight: 19 }}>{post.book.book_name}</Text>
            {post.book.authors.length ? <Text variant="bodySm" color="muted">{post.book.authors.join(", ")}</Text> : null}
            {post.rating ? <Stars value={post.rating} /> : null}
            {post.text ? <Text variant="bodySm" style={{ lineHeight: 21 }}>{post.text}</Text> : null}
          </View>
        </View>
      ) : (
        <>
          {body ? <Text variant="body" style={{ lineHeight: 23, fontStyle: post.kind === "passage" ? "italic" : "normal" }}>{body}</Text> : null}
          {post.book ? (
            <BookLink workId={bookId ?? undefined} title={post.book.book_name}>
              <Text variant="bodySm" color="muted">— {post.book.book_name}{post.book.authors.length ? `, ${post.book.authors[0]}` : ""}</Text>
            </BookLink>
          ) : null}
          {post.photos.length ? <Photos photos={post.photos} /> : null}
          {post.poll ? <Poll poll={post.poll} onVote={onVote} /> : null}
        </>
      )}

      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={post.liked ? "Unlike post" : "Like post"} onPress={onLike} style={{ flexDirection: "row", alignItems: "center", gap: 5, minHeight: 32 }}>
          <Icon name="heart" size={18} color={post.liked ? t.palette.clay[500] : t.colors.text.muted} />
          <Text variant="eyebrow" color={post.liked ? t.palette.clay[500] : "muted"}>{post.likes}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="View comments" onPress={onComment} style={{ flexDirection: "row", alignItems: "center", gap: 5, minHeight: 32 }}>
          <Icon name="message-circle" size={18} color={t.colors.text.muted} />
          <Text variant="eyebrow" color="muted">{post.comments}</Text>
        </Pressable>
        {post.kind === "book" && post.book?.open_library_key && !post.own ? (
          <Button size="sm" variant={saved ? "ghost" : "outline"} icon={saved ? "check" : "bookmark-plus"} disabled={saved} onPress={onSave} style={{ marginLeft: "auto" }}>
            {saved ? "On your list" : "Want to read"}
          </Button>
        ) : null}
      </View>

      {post.latest_comment ? (
        <View style={{ borderTopWidth: 1, borderTopColor: t.colors.border.subtle, paddingTop: 10, gap: 5 }}>
          <Text variant="bodySm" numberOfLines={2} style={{ fontSize: 13, lineHeight: 18 }}>
            <Text variant="label" style={{ fontSize: 13 }}>{post.latest_comment.author}</Text>
            <Text variant="bodySm" style={{ fontSize: 13 }}> {post.latest_comment.text}</Text>
          </Text>
          {post.comments > 1 ? (
            <Pressable accessibilityRole="button" onPress={onComment} style={{ alignSelf: "flex-start" }}>
              <Text variant="label" color="link" style={{ fontSize: 13 }}>View all {post.comments} comments</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}

type SheetProps = { visible: boolean; title: string; onClose: () => void; children: React.ReactNode };

// iOS shows sheets the system way: a card that slides up, fills most of the screen and can be
// swiped down to close. Android and the web have no such thing, so they get our own.
const NATIVE_SHEET = Platform.OS === "ios";

function Sheet(props: SheetProps) {
  return NATIVE_SHEET ? <NativeSheet {...props} /> : <SlideUpSheet {...props} />;
}

/** How tall the on-screen keyboard is, 0 while it is hidden; changes in step with its animation. */
function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS === "web") return;
    // Android only reports the keyboard once it has finished moving.
    const ios = Platform.OS === "ios";
    const show = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", (e) => {
      if (ios) Keyboard.scheduleLayoutAnimation(e);
      setHeight(e.endCoordinates.height);
    });
    const hide = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", (e) => {
      if (ios) Keyboard.scheduleLayoutAnimation(e);
      setHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

function NativeSheet({ visible, title, onClose, children }: SheetProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  // The sheet's bottom edge is the screen's, so padding it by the keyboard's height keeps
  // everything in it above the keyboard.
  const keyboard = useKeyboardHeight();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: keyboard ? keyboard + 12 : Math.max(insets.bottom, 20), gap: 14, backgroundColor: t.colors.surface.card }}>
        <View style={{ alignSelf: "center", width: 36, height: 5, borderRadius: 3, backgroundColor: t.colors.surface.sunken }} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text variant="h2" style={{ flex: 1 }}>{title}</Text>
          {keyboard ? (
            <Button size="sm" variant="ghost" onPress={() => Keyboard.dismiss()}>
              Done
            </Button>
          ) : null}
          <IconButton icon="x" label={`Close ${title.toLowerCase()}`} variant="ghost" size="sm" onPress={onClose} />
        </View>
        {children}
      </View>
    </Modal>
  );
}

function SlideUpSheet({ visible, title, onClose, children }: SheetProps) {
  const t = useTheme();
  const { height } = useWindowDimensions();
  const keyboard = useKeyboardHeight();
  // The Modal's own "slide" animation moves its whole content, backdrop included. Instead the
  // backdrop fades while only the sheet slides, and the Modal stays mounted until it is down.
  const [mounted, setMounted] = useState(visible);
  const shown = useRef(new Animated.Value(visible ? 1 : 0)).current;
  useEffect(() => {
    if (visible) setMounted(true);
    const animation = Animated.timing(shown, {
      toValue: visible ? 1 : 0,
      duration: visible ? t.duration.base : t.duration.fast,
      easing: t.easing.easeOut,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, shown, t]);

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View pointerEvents="none" style={{ position: "absolute", inset: 0, backgroundColor: t.colors.surface.overlay, opacity: shown }} />
      {/* An Android modal covers the whole screen and is not resized for the keyboard, so the
          sheet is pushed up by the keyboard's height here. The web needs nothing. */}
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === "android"} style={{ flex: 1, justifyContent: "flex-end" }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Close ${title.toLowerCase()}`} onPress={onClose} style={{ flex: 1 }} />
        <Animated.View
          style={{
            maxHeight: "88%",
            padding: 20,
            paddingBottom: 28,
            gap: 14,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            backgroundColor: t.colors.surface.card,
            transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }],
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Text variant="h2" style={{ flex: 1 }}>{title}</Text>
            {keyboard ? (
              <Button size="sm" variant="ghost" onPress={() => Keyboard.dismiss()}>
                Done
              </Button>
            ) : null}
            <IconButton icon="x" label={`Close ${title.toLowerCase()}`} variant="ghost" size="sm" onPress={onClose} />
          </View>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function ComposerModal({ kind: initialKind, onClose, onPublished }: { kind: PostKind | null; onClose: () => void; onPublished: (post: CommunityPost) => void }) {
  const t = useTheme();
  const [kind, setKind] = useState<PostKind>("text");
  const [text, setText] = useState("");
  const [book, setBook] = useState<LibraryItem | null>(null);
  const [rating, setRating] = useState(0);
  const [spoiler, setSpoiler] = useState(false);
  const [options, setOptions] = useState(["", ""]);
  const [photos, setPhotos] = useState<ShelfPhoto[]>([]);
  const [library, setLibrary] = useState<LibraryItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Start fresh each time the composer opens.
  useEffect(() => {
    if (initialKind === null) return;
    setKind(initialKind);
    setText("");
    setBook(null);
    setRating(0);
    setSpoiler(false);
    setOptions(["", ""]);
    setPhotos([]);
    setError(null);
  }, [initialKind]);

  // Books can only be attached from the reader's library (Open Library books only).
  useEffect(() => {
    if ((kind === "book" || kind === "passage") && library === null) {
      listLibrary()
        .then((items) => setLibrary(items.filter((item) => item.open_library_key && !item.custom)))
        .catch((e) => setError(errorMessage(e)));
    }
  }, [kind, library]);

  const filledOptions = options.map((o) => o.trim()).filter(Boolean);
  const ready =
    kind === "book" ? !!book
    : kind === "photo" ? photos.length > 0
    : kind === "poll" ? !!text.trim() && filledOptions.length >= 2
    : !!text.trim();

  async function pickPhotos() {
    try {
      const picked = await choosePhotos(MAX_PHOTOS - photos.length, PHOTO_EDGE);
      setPhotos([...photos, ...picked].slice(0, MAX_PHOTOS));
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function publish() {
    setBusy(true);
    setError(null);
    try {
      onPublished(
        await createPost({
          kind,
          text: text.trim(),
          openLibraryKey: kind === "book" || kind === "passage" ? book?.open_library_key ?? undefined : undefined,
          rating: kind === "book" && rating ? rating : undefined,
          spoiler,
          pollOptions: kind === "poll" ? filledOptions : undefined,
          photos: kind === "photo" ? photos : undefined,
        }),
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const inputStyle = { padding: 12, borderRadius: t.radius.md, backgroundColor: t.colors.surface.sunken, color: t.colors.text.body, fontFamily: t.font("body"), fontSize: 15 } as const;

  return (
    <Sheet visible={initialKind !== null} title="Create a post" onClose={onClose}>
      <ScrollView style={NATIVE_SHEET ? { flex: 1 } : undefined} keyboardShouldPersistTaps="handled" keyboardDismissMode={NATIVE_SHEET ? "interactive" : "on-drag"} showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 4 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {(Object.keys(kindLabels) as PostKind[]).map((k) => (
            <Button key={k} size="sm" variant={k === kind ? "primary" : "outline"} onPress={() => setKind(k)}>
              {kindLabels[k]}
            </Button>
          ))}
        </View>

        {kind === "book" || kind === "passage" ? (
          <View style={{ gap: 8 }}>
            <Text variant="label">{kind === "book" ? "Which book?" : "From a book (optional)"}</Text>
            {library === null ? (
              <Spinner label="Loading your library" />
            ) : library.length === 0 ? (
              <Text variant="bodySm" color="muted">Add books to your library to share them here.</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                {library.map((item) => {
                  const selected = book?.id === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={item.book_name}
                      onPress={() => setBook(selected ? null : item)}
                      style={{ width: 70, gap: 4, opacity: book && !selected ? 0.55 : 1 }}
                    >
                      <BookCover title={item.book_name} author={item.authors[0]} src={item.cover_url ?? undefined} width={70} style={selected ? { borderWidth: 3, borderColor: t.palette.moss[600] } : undefined} />
                      <Text variant="bodySm" numberOfLines={2} style={{ fontSize: 11, lineHeight: 13 }}>{item.book_name}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
            {kind === "book" ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 }}>
                <Text variant="bodySm" color="muted">Your stars</Text>
                <Stars value={rating} size={22} onChange={setRating} />
              </View>
            ) : null}
          </View>
        ) : null}

        <TextInput
          accessibilityLabel={kind === "poll" ? "Poll question" : "Post text"}
          multiline
          maxLength={2000}
          value={text}
          onChangeText={setText}
          placeholder={composerPrompts[kind]}
          placeholderTextColor={t.colors.text.subtle}
          textAlignVertical="top"
          style={[inputStyle, { minHeight: kind === "poll" ? 60 : 110, fontSize: 16 }]}
        />

        {kind === "poll" ? (
          <View style={{ gap: 8 }}>
            {options.map((option, index) => (
              <View key={index} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <TextInput
                  accessibilityLabel={`Option ${index + 1}`}
                  maxLength={80}
                  value={option}
                  onChangeText={(value) => setOptions(options.map((o, i) => (i === index ? value : o)))}
                  placeholder={`Option ${index + 1}`}
                  placeholderTextColor={t.colors.text.subtle}
                  style={[inputStyle, { flex: 1 }]}
                />
                {options.length > 2 ? (
                  <IconButton icon="x" label={`Remove option ${index + 1}`} variant="ghost" size="sm" onPress={() => setOptions(options.filter((_, i) => i !== index))} />
                ) : null}
              </View>
            ))}
            {options.length < 4 ? (
              <Button size="sm" variant="ghost" icon="plus" onPress={() => setOptions([...options, ""])} style={{ alignSelf: "flex-start" }}>
                Add an option
              </Button>
            ) : null}
          </View>
        ) : null}

        {kind === "photo" ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {photos.map((photo, index) => (
              <View key={photo.uri}>
                <Image source={{ uri: photo.uri }} style={{ width: 76, height: 76, borderRadius: t.radius.md }} />
                <IconButton
                  icon="x"
                  label={`Remove photo ${index + 1}`}
                  size="sm"
                  onPress={() => setPhotos(photos.filter((_, i) => i !== index))}
                  style={{ position: "absolute", top: -8, right: -8 }}
                />
              </View>
            ))}
            {photos.length < MAX_PHOTOS ? (
              <Button variant="outline" icon="image-plus" onPress={pickPhotos} style={{ height: 76 }}>
                {photos.length ? "Add more" : "Choose photos"}
              </Button>
            ) : null}
          </View>
        ) : null}

        {kind !== "poll" ? <Checkbox label="Contains spoilers" checked={spoiler} onChange={setSpoiler} /> : null}
        {error ? <Text color={t.colors.danger}>{error}</Text> : null}
        <Button fullWidth disabled={!ready} loading={busy} icon="send" onPress={publish}>
          Share with the community
        </Button>
      </ScrollView>
    </Sheet>
  );
}

export function CommentsModal({
  post,
  onClose,
  onChanged,
}: {
  post: CommunityPost | null;
  onClose: () => void;
  onChanged: (count: number, latest: CommunityPost["latest_comment"]) => void;
}) {
  const openProfile = useOpenProfile();
  const t = useTheme();
  const [threads, setThreads] = useState<PostComment[] | null>(null);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<PostComment | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (postId: string) => {
    try {
      const loaded = await getComments(postId);
      setThreads(loaded);
      const { count, latest } = commentSummary(loaded);
      onChanged(count, latest);
    } catch (e) {
      setError(errorMessage(e));
    }
    // onChanged is a fresh closure each render; reloading only depends on the post.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!post) return;
    setThreads(null);
    setDraft("");
    setReplyTo(null);
    setError(null);
    load(post.id);
  }, [post?.id, load]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send() {
    if (!post || !draft.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await addComment(post.id, draft.trim(), replyTo?.id);
      setDraft("");
      setReplyTo(null);
      await load(post.id);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove(comment: PostComment) {
    if (!post) return;
    if (!(await confirmAction("Delete this comment?", comment.replies.length ? "Its replies go with it." : "This can't be undone.", "Delete"))) return;
    try {
      await deleteComment(comment.id);
      await load(post.id);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  const row = (comment: PostComment, reply: boolean) => (
    <View key={comment.id} style={{ flexDirection: "row", gap: 10, marginLeft: reply ? 40 : 0 }}>
      <ProfileLink reader={comment.author} own={comment.own} onOpen={onClose}>
        <ReaderAvatar reader={comment.author} size={reply ? 28 : 34} />
      </ProfileLink>
      <View style={{ flex: 1, gap: 3 }}>
        <Text variant="bodySm">
          <Text
            variant="label"
            accessibilityRole="link"
            onPress={() => {
              onClose();
              openProfile(comment.author, comment.own);
            }}
          >
            {comment.own ? "You" : comment.author.name}
          </Text>
          <Text variant="bodySm" color="subtle">  {timeAgo(comment.created_at)}</Text>
        </Text>
        <Text variant="bodySm">{comment.text}</Text>
        <View style={{ flexDirection: "row", gap: 14 }}>
          <Pressable accessibilityRole="button" onPress={() => setReplyTo(comment)} hitSlop={6}>
            <Text variant="label" color="link" style={{ fontSize: 12 }}>Reply</Text>
          </Pressable>
          {comment.can_delete ? (
            <Pressable accessibilityRole="button" onPress={() => remove(comment)} hitSlop={6}>
              <Text variant="label" color="subtle" style={{ fontSize: 12 }}>Delete</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );

  const count = threads ? commentSummary(threads).count : (post?.comments ?? 0);

  return (
    <Sheet visible={post !== null} title={`${count} comment${count === 1 ? "" : "s"}`} onClose={onClose}>
      <ScrollView style={NATIVE_SHEET ? { flex: 1 } : { maxHeight: 380 }} contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled" keyboardDismissMode={NATIVE_SHEET ? "interactive" : "on-drag"}>
        {threads === null ? (
          <Spinner label="Loading comments" />
        ) : threads.length === 0 ? (
          <Text variant="bodySm" color="muted">Start the conversation.</Text>
        ) : (
          threads.map((thread) => (
            <View key={thread.id} style={{ gap: 10 }}>
              {row(thread, false)}
              {thread.replies.map((reply) => row(reply, true))}
            </View>
          ))
        )}
      </ScrollView>
      {error ? <Text color={t.colors.danger}>{error}</Text> : null}
      {replyTo ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text variant="bodySm" color="muted" style={{ flex: 1 }} numberOfLines={1}>Replying to {replyTo.own ? "yourself" : replyTo.author.name}</Text>
          <IconButton icon="x" label="Cancel reply" variant="ghost" size="sm" onPress={() => setReplyTo(null)} />
        </View>
      ) : null}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <TextInput
          accessibilityLabel="Write a comment"
          value={draft}
          maxLength={1000}
          onChangeText={setDraft}
          onSubmitEditing={send}
          placeholder={replyTo ? "Write a reply…" : "Add a comment…"}
          placeholderTextColor={t.colors.text.subtle}
          style={{ flex: 1, minHeight: 44, paddingHorizontal: 14, borderRadius: 999, backgroundColor: t.colors.surface.sunken, color: t.colors.text.body, fontFamily: t.font("body"), fontSize: 14 }}
        />
        <IconButton icon="send" label="Send comment" variant="primary" size="md" disabled={!draft.trim() || busy} onPress={send} />
      </View>
    </Sheet>
  );
}
