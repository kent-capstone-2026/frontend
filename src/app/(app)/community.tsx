import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Alert, Modal, Pressable, ScrollView, TextInput, View } from "react-native";

import { Avatar, BookCover, Button, Card, Icon, IconButton, Screen, Tabs, Text, useBreakpoint, useTheme } from "@/ui";

type CommunitySection = "feed" | "groups" | "following" | "friends";
type ComposerKind = "text" | "photo" | "book" | "passage" | "poll";

type FeedPost = {
  id: string;
  name: string;
  time: string;
  action: string;
  text: string;
  likes: number;
  comments: number;
  book?: {
    title: string;
    author: string;
    isbn: string;
    tone: "clay" | "ochre" | "slate" | "bark";
  };
  comment?: {
    name: string;
    text: string;
  };
  bookstore?: boolean;
};

const initialPosts: FeedPost[] = [
  {
    id: "maya-finished",
    name: "Maya Okafor",
    time: "2h",
    action: "finished a book",
    text: "Cried on the train. Worth it. Sadie and Sam will live in my head for a while.",
    likes: 12,
    comments: 5,
    book: {
      title: "Tomorrow, and Tomorrow, and Tomorrow",
      author: "Gabrielle Zevin",
      isbn: "9780593321201",
      tone: "clay",
    },
    comment: {
      name: "Ines",
      text: "The chapter set in the hospital wrecked me.",
    },
  },
  {
    id: "fern-folio",
    name: "Fern & Folio Books",
    time: "1h",
    action: "is hosting an event",
    text: "Signed copies of The Overstory arrive this week. Join us Saturday for a little reading and conversation.",
    likes: 8,
    comments: 3,
    bookstore: true,
  },
  {
    id: "ines-passage",
    name: "Ines Park",
    time: "3h",
    action: "shared a passage",
    text: "What we call our despair is often only the painful eagerness of unfed hope.",
    likes: 21,
    comments: 7,
  },
];

const groups = [
  {
    name: "Sunday Readers",
    book: "Reading Piranesi",
    members: ["Maya Okafor", "Sam Reyes", "Ines Park"],
    count: 4,
    rank: 2,
    streak: 6,
    tone: "slate" as const,
    isbn: "9781635575637",
  },
  {
    name: "Slow Classics Club",
    book: "Reading Middlemarch",
    members: ["Priya Nair", "Ines Park", "Tom Hale"],
    count: 12,
    rank: 5,
    streak: 2,
    tone: "clay" as const,
    isbn: "9780141439549",
  },
  {
    name: "Nature Nerds",
    book: "Reading Entangled Life",
    members: ["Leo Brandt", "Ada Lin", "Ravi Shah"],
    count: 7,
    rank: 1,
    streak: 11,
    tone: "ochre" as const,
    isbn: "9780525510321",
  },
];

const friends = [
  { name: "Maya Okafor", title: "The Secret History", isbn: "9781400031702", progress: 40, tone: "bark" as const },
  { name: "Ines Park", title: "Piranesi", isbn: "9781635575637", progress: 75, tone: "slate" as const },
  { name: "Leo Brandt", title: "Stoner", isbn: "9781590171998", progress: 12, tone: "bark" as const },
];

const composerPrompts: Record<ComposerKind, string> = {
  text: "What's on your mind?",
  photo: "Add a note about your photo…",
  book: "What are you reading?",
  passage: "Share a passage you love…",
  poll: "Ask your bookish question…",
};

export default function CommunityScreen() {
  const t = useTheme();
  const router = useRouter();
  const { gutter } = useBreakpoint();
  const [section, setSection] = useState<CommunitySection>("feed");
  const [posts, setPosts] = useState(initialPosts);
  const [liked, setLiked] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [following, setFollowing] = useState<string[]>(["Fern & Folio Books"]);
  const [composer, setComposer] = useState<ComposerKind | null>(null);
  const [draft, setDraft] = useState("");
  const [commentPost, setCommentPost] = useState<FeedPost | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [matching, setMatching] = useState(false);
  const [newGroup, setNewGroup] = useState(false);
  const [inviteSent, setInviteSent] = useState(false);

  const visiblePosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? posts.filter((post) => `${post.name} ${post.action} ${post.text} ${post.book?.title ?? ""}`.toLowerCase().includes(query))
      : posts;
  }, [posts, search]);

  function openComposer(kind: ComposerKind) {
    setDraft("");
    setComposer(kind);
  }

  function publishPost() {
    const content = draft.trim();
    if (!content) return;
    setPosts((current) => [
      {
        id: `post-${Date.now()}`,
        name: "Sam Reyes",
        time: "now",
        action: composer === "passage" ? "shared a passage" : "posted",
        text: content,
        likes: 0,
        comments: 0,
      },
      ...current,
    ]);
    setComposer(null);
    setSection("feed");
  }

  function toggleLike(id: string) {
    setLiked((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  }

  function toggleSave(title: string) {
    setSaved((current) => (current.includes(title) ? current.filter((entry) => entry !== title) : [...current, title]));
  }

  function publishComment() {
    if (!commentDraft.trim() || !commentPost) return;
    setPosts((current) =>
      current.map((post) => (post.id === commentPost.id ? { ...post, comments: post.comments + 1 } : post)),
    );
    setCommentPost(null);
    setCommentDraft("");
  }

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
              label={searchOpen ? "Close search" : "Find readers"}
              size="sm"
              onPress={() => {
                setSearchOpen((open) => !open);
                setSearch("");
              }}
            />
            <IconButton
              icon="user-plus"
              label="Find friends"
              size="sm"
              variant="primary"
              onPress={() => setSection("friends")}
            />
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
              accessibilityLabel="Search community posts"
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

        <ScrollView
          style={{ flex: 1, minHeight: 0 }}
          contentContainerStyle={{ gap: 12, paddingBottom: 18 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {section === "feed" ? (
            <>
              <ComposerCard onOpen={openComposer} />
              {visiblePosts.map((post) => (
                <FeedCard
                  key={post.id}
                  post={post}
                  liked={liked.includes(post.id)}
                  saved={!!post.book && saved.includes(post.book.title)}
                  onLike={() => toggleLike(post.id)}
                  onComment={() => setCommentPost(post)}
                  onSave={() => post.book && toggleSave(post.book.title)}
                />
              ))}
              {visiblePosts.length === 0 ? (
                <Card padding={20}>
                  <Text color="muted" align="center">No posts match “{search}”.</Text>
                </Card>
              ) : null}
            </>
          ) : null}

          {section === "groups" ? (
            <>
              {matching ? (
                <Card variant="brand" shape="leaf" padding={18}>
                  <Text variant="eyebrow" color="onBrand">Finding your people</Text>
                  <Text variant="h3" color="onBrand" style={{ marginTop: 6 }}>We’ll let you know when a group fits.</Text>
                  <Button variant="highlight" size="sm" icon="check" onPress={() => setMatching(false)} style={{ marginTop: 12 }}>
                    Done
                  </Button>
                </Card>
              ) : (
                <Card variant="ochre" shape="leaf" padding={18}>
                  <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text variant="h2" style={{ fontSize: 23 }}>Looking for a group?</Text>
                      <Text variant="bodySm" color="muted" style={{ marginTop: 4 }}>
                        Tell us how you read. We’ll let you know when a group fits your style.
                      </Text>
                    </View>
                    <Icon name="radar" size={25} color={t.palette.bark[900]} />
                  </View>
                  <Button variant="outline" size="sm" icon="sparkles" onPress={() => setMatching(true)} style={{ marginTop: 14 }}>
                    Set up matching
                  </Button>
                </Card>
              )}

              <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: 2 }}>
                <Text variant="h2" style={{ fontSize: 24 }}>Your groups</Text>
                <Pressable accessibilityRole="button" onPress={() => setNewGroup(true)} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Icon name="plus" size={16} color={t.colors.text.link} />
                  <Text variant="label" color="link">New</Text>
                </Pressable>
              </View>

              {newGroup ? (
                <Card variant="sunken" padding={14}>
                  <Text variant="label">Your new group is ready to set up.</Text>
                  <Text variant="bodySm" color="muted" style={{ marginTop: 3 }}>Choose a name and invite your fellow readers next.</Text>
                  <Button size="sm" variant="outline" onPress={() => setNewGroup(false)} style={{ marginTop: 10 }}>Got it</Button>
                </Card>
              ) : null}

              {groups.map((group) => (
                <GroupCard key={group.name} group={group} />
              ))}
              <Button fullWidth variant="outline" icon="plus" onPress={() => setNewGroup(true)}>
                Start a bookworm group
              </Button>
            </>
          ) : null}

          {section === "following" ? (
            <>
              <Text variant="bodySm" color="muted">
                Bookstores and authors you follow, plus a few readers to discover.
              </Text>
              {["Fern & Folio Books", "Ines Park", "Maya Okafor"].map((name, index) => {
                const isFollowing = following.includes(name);
                return (
                  <Card key={name} padding={14}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                      <Avatar name={name} size={46} shape={index === 0 ? "leaf" : "circle"} />
                      <View style={{ flex: 1 }}>
                        <Text variant="label">{name}</Text>
                        <Text variant="bodySm" color="muted">{index === 0 ? "Independent bookstore · Portland" : "Reader · Contemporary fiction"}</Text>
                      </View>
                      <Button
                        size="sm"
                        variant={isFollowing ? "ghost" : "outline"}
                        icon={isFollowing ? "check" : "plus"}
                        onPress={() => setFollowing((current) => isFollowing ? current.filter((entry) => entry !== name) : [...current, name])}
                      >
                        {isFollowing ? "Following" : "Follow"}
                      </Button>
                    </View>
                  </Card>
                );
              })}
            </>
          ) : null}

          {section === "friends" ? (
            <>
              <Card variant="sunken" padding={16}>
                <Text variant="h3">Reading is better together.</Text>
                <Text variant="bodySm" color="muted" style={{ marginTop: 4 }}>Invite a friend and see what they’re reading.</Text>
                <Button size="sm" icon={inviteSent ? "check" : "user-plus"} onPress={() => setInviteSent(true)} style={{ marginTop: 12 }}>
                  {inviteSent ? "Invite ready" : "Invite a friend"}
                </Button>
              </Card>
              {friends.map((friend) => (
                <Card key={friend.name} padding={14}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <Avatar name={friend.name} size={44} />
                    <View style={{ flex: 1 }}>
                      <Text variant="label">{friend.name}</Text>
                      <Text variant="bodySm" color="muted">Reading {friend.title}</Text>
                      <View style={{ height: 5, marginTop: 7, borderRadius: t.radius.pill, backgroundColor: t.colors.surface.sunken, overflow: "hidden" }}>
                        <View style={{ width: `${friend.progress}%`, height: "100%", backgroundColor: t.palette.moss[500] }} />
                      </View>
                    </View>
                    <BookCover title={friend.title} author={friend.name} isbn={friend.isbn} tone={friend.tone} width={34} />
                  </View>
                </Card>
              ))}
            </>
          ) : null}
        </ScrollView>

        {section === "feed" ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Write a post"
            onPress={() => openComposer("text")}
            style={{
              position: "absolute",
              right: 2,
              bottom: 86,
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

        <BottomNavigation
          active="community"
          gutter={gutter}
          onCommunity={() => setSection("feed")}
          onLibrary={() => router.push("/library")}
          onScan={() => router.push("/scan")}
          onHome={() => router.push("/library")}
          onGames={() => Alert.alert("Games", "Reading games are coming soon.")}
        />
      </View>

      <ComposerModal
        kind={composer}
        value={draft}
        onChange={setDraft}
        onClose={() => setComposer(null)}
        onPublish={publishPost}
      />
      <CommentsModal
        post={commentPost}
        value={commentDraft}
        onChange={setCommentDraft}
        onClose={() => {
          setCommentPost(null);
          setCommentDraft("");
        }}
        onSend={publishComment}
      />
    </Screen>
  );
}

function ComposerCard({ onOpen }: { onOpen: (kind: ComposerKind) => void }) {
  const t = useTheme();
  const shortcuts: Array<{ kind: ComposerKind; label: string; icon: string; color: string }> = [
    { kind: "photo", label: "Photo", icon: "image", color: t.palette.slate[500] },
    { kind: "book", label: "Book", icon: "book-open", color: t.palette.moss[600] },
    { kind: "passage", label: "Passage", icon: "quote", color: t.palette.clay[500] },
    { kind: "poll", label: "Poll", icon: "chart-no-axes-column-increasing", color: t.palette.ochre[500] },
  ];

  return (
    <Card padding={12}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Write a post"
        onPress={() => onOpen("text")}
        style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
      >
        <Avatar name="Sam Reyes" size={36} />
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

function FeedCard({
  post,
  liked,
  saved,
  onLike,
  onComment,
  onSave,
}: {
  post: FeedPost;
  liked: boolean;
  saved: boolean;
  onLike: () => void;
  onComment: () => void;
  onSave: () => void;
}) {
  const t = useTheme();
  return (
    <Card padding={16}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Avatar name={post.name} size={36} shape={post.bookstore ? "leaf" : "circle"} tone={post.bookstore ? "moss" : undefined} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="bodySm" numberOfLines={1}>
            <Text variant="label">{post.bookstore ? "Fern & Folio Books" : post.name.split(" ")[0]}</Text>
            <Text variant="bodySm" color="muted"> {post.action}</Text>
          </Text>
          <Text variant="eyebrow" color="subtle" style={{ marginTop: 2, textTransform: "none", letterSpacing: 0 }}>
            {post.time}{post.bookstore ? " · Bookstore" : ""}
          </Text>
        </View>
        <IconButton icon="ellipsis" label="More post options" variant="ghost" size="sm" />
      </View>

      {post.book ? (
        <View style={{ flexDirection: "row", gap: 14 }}>
          <BookCover title={post.book.title} author={post.book.author} isbn={post.book.isbn} tone={post.book.tone} width={72} />
          <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
            <Text variant="label" style={{ fontSize: 15, lineHeight: 19 }}>{post.book.title}</Text>
            <View style={{ flexDirection: "row", gap: 2 }}>
              {[0, 1, 2, 3, 4].map((star) => <Icon key={star} name="star" size={14} color={t.palette.ochre[400]} />)}
            </View>
            <Text variant="bodySm" style={{ lineHeight: 21 }}>{post.text}</Text>
          </View>
        </View>
      ) : (
        <Text variant="body" style={{ lineHeight: 23 }}>{post.text}</Text>
      )}

      <View style={{ flexDirection: "row", alignItems: "center", gap: 16, paddingTop: 2 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={liked ? "Unlike post" : "Like post"} onPress={onLike} style={{ flexDirection: "row", alignItems: "center", gap: 5, minHeight: 32 }}>
          <Icon name="heart" size={18} color={liked ? t.palette.clay[500] : t.colors.text.muted} />
          <Text variant="eyebrow" color={liked ? t.palette.clay[500] : "muted"}>{post.likes + (liked ? 1 : 0)}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="View comments" onPress={onComment} style={{ flexDirection: "row", alignItems: "center", gap: 5, minHeight: 32 }}>
          <Icon name="message-circle" size={18} color={t.colors.text.muted} />
          <Text variant="eyebrow" color="muted">{post.comments}</Text>
        </Pressable>
        {post.book ? (
          <Button size="sm" variant={saved ? "ghost" : "outline"} icon={saved ? "check" : "bookmark-plus"} onPress={onSave} style={{ marginLeft: "auto" }}>
            {saved ? "Saved" : "Want to read"}
          </Button>
        ) : null}
      </View>

      {post.comment ? (
        <View style={{ borderTopWidth: 1, borderTopColor: t.colors.border.subtle, paddingTop: 10, gap: 5 }}>
          <Text variant="bodySm" style={{ fontSize: 13, lineHeight: 18 }}>
            <Text variant="label" style={{ fontSize: 13 }}>{post.comment.name}</Text>
            <Text variant="bodySm" style={{ fontSize: 13 }}> {post.comment.text}</Text>
          </Text>
          <Pressable accessibilityRole="button" onPress={onComment} style={{ alignSelf: "flex-start" }}>
            <Text variant="label" color="link" style={{ fontSize: 13 }}>View all {post.comments} comments</Text>
          </Pressable>
        </View>
      ) : null}
    </Card>
  );
}

function GroupCard({ group }: { group: (typeof groups)[number] }) {
  const t = useTheme();
  return (
    <Card padding={14}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <BookCover title={group.book} author={group.name} isbn={group.isbn} tone={group.tone} width={52} />
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Text variant="label" numberOfLines={1} style={{ fontSize: 16, flexShrink: 1 }}>{group.name}</Text>
            <Icon name={group.name === "Sunday Readers" ? "lock-keyhole" : "globe-2"} size={13} color={t.colors.text.subtle} />
            {group.name === "Sunday Readers" ? <View style={{ minWidth: 18, height: 18, justifyContent: "center", alignItems: "center", borderRadius: 99, backgroundColor: t.palette.clay[500], paddingHorizontal: 5 }}><Text variant="eyebrow" color="inverse" style={{ fontSize: 10 }}>3</Text></View> : null}
          </View>
          <Text variant="bodySm" color="muted" numberOfLines={1} style={{ fontSize: 13 }}>{group.book}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
            {group.members.map((name, index) => (
              <Avatar key={name} name={name} size={20} style={{ marginLeft: index ? -6 : 0, borderWidth: 1.5, borderColor: t.colors.surface.card }} />
            ))}
            <Text variant="eyebrow" color="subtle" style={{ marginLeft: 8, fontSize: 10, textTransform: "none", letterSpacing: 0 }}>{group.count} members</Text>
          </View>
        </View>
        <View style={{ alignItems: "flex-end", gap: 5 }}>
          <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: group.rank === 1 ? t.palette.ochre[300] : t.colors.surface.sunken }}>
            <Text variant="eyebrow" style={{ fontSize: 10 }}># {group.rank}</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, backgroundColor: t.palette.clay[50] }}>
            <Icon name="flame" size={12} color={t.palette.clay[500]} />
            <Text variant="eyebrow" color={t.palette.clay[500]} style={{ fontSize: 10 }}>{group.streak}</Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

function BottomNavigation({
  active,
  gutter,
  onHome,
  onLibrary,
  onScan,
  onCommunity,
  onGames,
}: {
  active: "community";
  gutter: number;
  onHome: () => void;
  onLibrary: () => void;
  onScan: () => void;
  onCommunity: () => void;
  onGames: () => void;
}) {
  const t = useTheme();
  const inactive = t.palette.bark[400];
  const activeColor = t.palette.moss[700];
  const items = [
    { label: "Home", icon: "house", onPress: onHome },
    { label: "Library", icon: "library", onPress: onLibrary },
  ];

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-around",
        marginHorizontal: -gutter,
        marginBottom: -gutter,
        paddingTop: 5,
        paddingBottom: 8,
        borderTopWidth: 1,
        borderTopColor: t.colors.border.subtle,
        backgroundColor: t.colors.surface.glass,
      }}
    >
      {items.map((item) => (
        <Pressable key={item.label} accessibilityRole="button" onPress={item.onPress} style={{ flex: 1, alignItems: "center", gap: 3, paddingVertical: 5 }}>
          <Icon name={item.icon} size={23} color={inactive} />
          <Text variant="bodySm" color="subtle" style={{ fontSize: 11 }}>{item.label}</Text>
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" accessibilityLabel="Scan books" onPress={onScan} style={{ flex: 1, alignItems: "center" }}>
        <View style={{ width: 58, height: 58, alignItems: "center", justifyContent: "center", marginTop: -19, backgroundColor: t.palette.moss[600], ...t.cornerRadius.leaf, boxShadow: t.stamps.moss }}>
          <Icon name="scan-line" size={25} color={t.colors.text.onBrand} />
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: active === "community" }} onPress={onCommunity} style={{ flex: 1, alignItems: "center", gap: 3, paddingVertical: 5 }}>
        <Icon name="users" size={23} color={activeColor} />
        <Text variant="bodySm" color="link" style={{ fontSize: 11 }}>Community</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onGames} style={{ flex: 1, alignItems: "center", gap: 3, paddingVertical: 5 }}>
        <Icon name="brain" size={23} color={inactive} />
        <Text variant="bodySm" color="subtle" style={{ fontSize: 11 }}>Games</Text>
      </Pressable>
    </View>
  );
}

function ComposerModal({
  kind,
  value,
  onChange,
  onClose,
  onPublish,
}: {
  kind: ComposerKind | null;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onPublish: () => void;
}) {
  const t = useTheme();
  const prompt = kind ? composerPrompts[kind] : composerPrompts.text;
  return (
    <Modal visible={kind !== null} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: t.colors.surface.overlay }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close composer" onPress={onClose} style={{ flex: 1 }} />
        <View style={{ padding: 20, paddingBottom: 28, gap: 14, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: t.colors.surface.card }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text variant="h2">Create a post</Text>
            <IconButton icon="x" label="Close composer" variant="ghost" size="sm" onPress={onClose} />
          </View>
          <TextInput
            accessibilityLabel="Post text"
            autoFocus
            multiline
            maxLength={500}
            value={value}
            onChangeText={onChange}
            placeholder={prompt}
            placeholderTextColor={t.colors.text.subtle}
            textAlignVertical="top"
            style={{ minHeight: 120, padding: 14, borderRadius: t.radius.md, backgroundColor: t.colors.surface.sunken, color: t.colors.text.body, fontFamily: t.font("body"), fontSize: 16 }}
          />
          <Button fullWidth disabled={!value.trim()} icon="send" onPress={onPublish}>Share with the community</Button>
        </View>
      </View>
    </Modal>
  );
}

function CommentsModal({
  post,
  value,
  onChange,
  onClose,
  onSend,
}: {
  post: FeedPost | null;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onSend: () => void;
}) {
  const t = useTheme();
  return (
    <Modal visible={post !== null} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: t.colors.surface.overlay }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close comments" onPress={onClose} style={{ flex: 1 }} />
        <View style={{ minHeight: 340, padding: 20, paddingBottom: 28, gap: 16, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: t.colors.surface.card }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text variant="h2">{post?.comments ?? 0} comments</Text>
            <IconButton icon="x" label="Close comments" variant="ghost" size="sm" onPress={onClose} />
          </View>
          {post?.comment ? (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Avatar name={post.comment.name} size={34} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text variant="label">{post.comment.name}</Text>
                <Text variant="bodySm">{post.comment.text}</Text>
              </View>
            </View>
          ) : (
            <Text variant="bodySm" color="muted">Start the conversation.</Text>
          )}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: "auto" }}>
            <TextInput
              accessibilityLabel="Write a comment"
              value={value}
              onChangeText={onChange}
              placeholder="Add a comment…"
              placeholderTextColor={t.colors.text.subtle}
              style={{ flex: 1, minHeight: 44, paddingHorizontal: 14, borderRadius: 999, backgroundColor: t.colors.surface.sunken, color: t.colors.text.body, fontFamily: t.font("body"), fontSize: 14 }}
            />
            <IconButton icon="send" label="Send comment" variant="primary" size="md" disabled={!value.trim()} onPress={onSend} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
