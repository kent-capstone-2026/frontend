import { useCallback, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { Alert, Modal, Pressable, ScrollView, TextInput, View } from "react-native";

import {
  API_URL, communityComments, communityFriend, communityGroups, communityPosts, communityReaders,
  createCommunityComment, createCommunityGroup, createCommunityPost, setCommunityFollow,
  setCommunityLike, setCommunityMembership,
  type CommunityComment, type CommunityGroup, type CommunityPerson, type CommunityPost, type CommunityReader,
} from "@/api";
import { useProfile } from "@/profile/ProfileContext";
import { Avatar, Button, Card, Icon, IconButton, Screen, Tabs, Text, useTheme } from "@/ui";

type Section = "feed" | "groups" | "following" | "friends";
type Composer = "text" | "passage" | "group" | null;

function PersonAvatar({ person, size = 40 }: { person: CommunityPerson; size?: number }) {
  return <Avatar name={person.name} size={size} tone={person.avatar_tone} src={person.photo ? `${API_URL}${person.photo}` : undefined} />;
}

export default function CommunityScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const t = useTheme();
  const [section, setSection] = useState<Section>("feed");
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [readers, setReaders] = useState<CommunityReader[]>([]);
  const [groups, setGroups] = useState<CommunityGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [composer, setComposer] = useState<Composer>(null);
  const [draft, setDraft] = useState("");
  const [commentPost, setCommentPost] = useState<CommunityPost | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentDraft, setCommentDraft] = useState("");

  const load = useCallback(async () => {
    setError(null);
    try {
      const [nextPosts, nextReaders, nextGroups] = await Promise.all([
        communityPosts(), communityReaders(), communityGroups(),
      ]);
      setPosts(nextPosts);
      setReaders(nextReaders);
      setGroups(nextGroups);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the community.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  async function act(action: () => Promise<void>, after?: () => void) {
    if (busy) return;
    setBusy(true);
    try {
      await action();
      after?.();
      await load();
    } catch (e) {
      Alert.alert("Community", e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function openComposer(kind: Composer) {
    setDraft("");
    setComposer(kind);
  }

  function publish() {
    const text = draft.trim();
    if (!text || !composer) return;
    void act(
      () => composer === "group" ? createCommunityGroup(text) : createCommunityPost(text, composer),
      () => { setComposer(null); setDraft(""); },
    );
  }

  async function openComments(post: CommunityPost) {
    setBusy(true);
    try {
      const result = await communityComments(post.id);
      setComments(result);
      setCommentDraft("");
      setCommentPost(post);
    } catch (e) {
      Alert.alert("Comments", e instanceof Error ? e.message : "Could not load comments.");
    } finally {
      setBusy(false);
    }
  }

  function sendComment() {
    const text = commentDraft.trim();
    if (!commentPost || !text) return;
    void act(async () => {
      await createCommunityComment(commentPost.id, text);
      setCommentDraft("");
      setComments(await communityComments(commentPost.id));
    });
  }

  const query = search.trim().toLowerCase();
  const visiblePosts = posts.filter((post) => `${post.author.name} ${post.author.username} ${post.text}`.toLowerCase().includes(query));
  const visibleReaders = readers.filter((reader) => `${reader.name} ${reader.username}`.toLowerCase().includes(query));
  const visibleGroups = groups.filter((group) => group.name.toLowerCase().includes(query));

  return (
    <Screen width="full" scroll={false} contentStyle={{ flex: 1, minHeight: 0 }}>
      <View style={{ flex: 1, minHeight: 0 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text variant="h1" numberOfLines={1} style={{ fontSize: 36, lineHeight: 40, flexShrink: 1 }}>Community</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <IconButton icon={searchOpen ? "x" : "search"} label={searchOpen ? "Close search" : "Search community"} size="sm"
              onPress={() => { setSearchOpen(!searchOpen); setSearch(""); }} />
            <IconButton icon="user-plus" label="Find friends" size="sm" variant="primary" onPress={() => setSection("friends")} />
            <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={() => router.push("/profile")}>
              <Avatar name={profile.name} src={profile.photo} tone={profile.avatarTone} size={36} />
            </Pressable>
          </View>
        </View>
        {searchOpen ? (
          <TextInput accessibilityLabel="Search community" value={search} onChangeText={setSearch}
            placeholder="Search community" placeholderTextColor={t.colors.text.subtle}
            style={{ marginTop: 12, paddingHorizontal: 14, height: 42, borderRadius: t.radius.pill, backgroundColor: t.colors.surface.sunken, color: t.colors.text.body }} />
        ) : null}
        <Tabs fullWidth value={section} onChange={(value) => setSection(value as Section)}
          style={{ marginTop: 16, marginBottom: 14 }}
          items={[{ value: "feed", label: "Feed" }, { value: "groups", label: "Groups" },
            { value: "following", label: "Following" }, { value: "friends", label: "Friends" }]} />

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
          {loading ? <Text color="muted">Loading community…</Text> : null}
          {error ? <Card padding={16}><Text color="muted">{error}</Text><Button size="sm" onPress={() => void load()}>Retry</Button></Card> : null}
          {!loading && !error && section === "feed" ? (
            <>
              <Card padding={14}>
                <Pressable accessibilityRole="button" accessibilityLabel="Write a post" onPress={() => openComposer("text")}
                  style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <Avatar name={profile.name} src={profile.photo} tone={profile.avatarTone} size={36} />
                  <Text color="muted">What’s on your mind?</Text>
                </Pressable>
                <Button size="sm" variant="outline" icon="quote" onPress={() => openComposer("passage")} style={{ marginTop: 10 }}>Share a passage</Button>
              </Card>
              {visiblePosts.map((post) => (
                <Card key={post.id} padding={16}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <PersonAvatar person={post.author} size={36} />
                    <View style={{ flex: 1 }}>
                      <Text variant="label">{post.author.name}</Text>
                      <Text variant="bodySm" color="muted">{post.kind === "passage" ? "shared a passage" : "posted"} · {new Date(post.created_at).toLocaleDateString()}</Text>
                    </View>
                  </View>
                  <Text variant="body" style={{ marginTop: 12, lineHeight: 23 }}>{post.text}</Text>
                  <View style={{ flexDirection: "row", gap: 20, marginTop: 12 }}>
                    <Pressable accessibilityRole="button" accessibilityLabel={post.liked ? "Unlike post" : "Like post"} disabled={busy}
                      onPress={() => void act(() => setCommunityLike(post.id, !post.liked))} style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                      <Icon name="heart" size={18} color={post.liked ? t.palette.clay[500] : t.colors.text.muted} />
                      <Text variant="bodySm">{post.likes}</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" accessibilityLabel="View comments" disabled={busy}
                      onPress={() => void openComments(post)} style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                      <Icon name="message-circle" size={18} color={t.colors.text.muted} />
                      <Text variant="bodySm">{post.comments}</Text>
                    </Pressable>
                  </View>
                </Card>
              ))}
              {visiblePosts.length === 0 ? <Text color="muted">No posts yet. Start the conversation.</Text> : null}
            </>
          ) : null}
          {!loading && !error && section === "groups" ? (
            <>
              <Card variant="ochre" shape="leaf" padding={18}>
                <Text variant="h2">Find your reading community</Text>
                <Text variant="bodySm" color="muted" style={{ marginTop: 4 }}>Create a public group or join one below.</Text>
                <Button variant="outline" size="sm" icon="plus" onPress={() => openComposer("group")} style={{ marginTop: 12 }}>New group</Button>
              </Card>
              {visibleGroups.map((group) => (
                <Card key={group.id} padding={14}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <Icon name="globe-2" size={22} color={t.colors.text.muted} />
                    <View style={{ flex: 1 }}><Text variant="label">{group.name}</Text><Text variant="bodySm" color="muted">{group.members} members</Text></View>
                    <Button size="sm" variant={group.joined ? "ghost" : "outline"} disabled={busy}
                      onPress={() => void act(() => setCommunityMembership(group.id, !group.joined))}>{group.joined ? "Leave" : "Join"}</Button>
                  </View>
                </Card>
              ))}
              {visibleGroups.length === 0 ? <Text color="muted">No groups found.</Text> : null}
            </>
          ) : null}
          {!loading && !error && (section === "following" || section === "friends") ? (
            <>
              <Text variant="bodySm" color="muted">{section === "following" ? "Discover readers and follow their updates." : "Send a request to connect with another reader."}</Text>
              {visibleReaders.map((reader) => (
                <Card key={reader.id} padding={14}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <PersonAvatar person={reader} size={44} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text variant="label">{reader.name}</Text>
                      {reader.username ? <Text variant="bodySm" color="muted">@{reader.username}</Text> : null}
                    </View>
                    {section === "following" ? (
                      <Button size="sm" variant={reader.following ? "ghost" : "outline"} disabled={busy}
                        onPress={() => void act(() => setCommunityFollow(reader.id, !reader.following))}>{reader.following ? "Following" : "Follow"}</Button>
                    ) : (
                      <Button size="sm" variant="outline" disabled={busy}
                        onPress={() => void act(() => communityFriend(reader.id, reader.friendship === "none" ? "POST" : reader.friendship === "received" ? "PUT" : "DELETE"))}>
                        {reader.friendship === "none" ? "Add friend" : reader.friendship === "received" ? "Accept" : reader.friendship === "sent" ? "Cancel" : "Remove"}
                      </Button>
                    )}
                  </View>
                  {section === "friends" && reader.friendship === "received" ? (
                    <Button size="sm" variant="ghost" disabled={busy} onPress={() => void act(() => communityFriend(reader.id, "DELETE"))}>Decline request</Button>
                  ) : null}
                  {section === "friends" && reader.friendship !== "none" ? (
                    <Text variant="bodySm" color="muted" style={{ marginTop: 4 }}>{reader.friendship === "friends" ? "Friends" : reader.friendship === "sent" ? "Request sent" : "Friend request received"}</Text>
                  ) : null}
                </Card>
              ))}
              {visibleReaders.length === 0 ? <Text color="muted">No readers found.</Text> : null}
            </>
          ) : null}
        </ScrollView>
      </View>
      <Modal visible={composer !== null} transparent animationType="slide" onRequestClose={() => setComposer(null)}>
        <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: t.colors.surface.overlay }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close composer" onPress={() => setComposer(null)} style={{ flex: 1 }} />
          <View style={{ padding: 20, paddingBottom: 28, gap: 14, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: t.colors.surface.card }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text variant="h2">{composer === "group" ? "Create a group" : "Create a post"}</Text>
              <IconButton icon="x" label="Close composer" variant="ghost" size="sm" onPress={() => setComposer(null)} />
            </View>
            <TextInput accessibilityLabel={composer === "group" ? "Group name" : "Post text"} value={draft} onChangeText={setDraft}
              multiline={composer !== "group"} maxLength={composer === "group" ? 80 : 500}
              placeholder={composer === "group" ? "Group name" : composer === "passage" ? "Share a passage you love…" : "What’s on your mind?"}
              placeholderTextColor={t.colors.text.subtle}
              style={{ minHeight: composer === "group" ? 48 : 120, padding: 14, borderRadius: t.radius.md, backgroundColor: t.colors.surface.sunken, color: t.colors.text.body, textAlignVertical: "top" }} />
            <Button fullWidth disabled={busy || !draft.trim()} onPress={publish}>{composer === "group" ? "Create group" : "Share with the community"}</Button>
          </View>
        </View>
      </Modal>
      <Modal visible={commentPost !== null} transparent animationType="slide" onRequestClose={() => setCommentPost(null)}>
        <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: t.colors.surface.overlay }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close comments" onPress={() => setCommentPost(null)} style={{ flex: 1 }} />
          <View style={{ height: 400, padding: 20, paddingBottom: 28, gap: 14, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: t.colors.surface.card }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text variant="h2">Comments</Text><IconButton icon="x" label="Close comments" variant="ghost" size="sm" onPress={() => setCommentPost(null)} />
            </View>
            <ScrollView contentContainerStyle={{ gap: 12 }}>
              {comments.map((comment) => (
                <View key={comment.id} style={{ flexDirection: "row", gap: 10 }}>
                  <PersonAvatar person={comment.author} size={34} />
                  <View style={{ flex: 1 }}><Text variant="label">{comment.author.name}</Text><Text variant="bodySm">{comment.text}</Text></View>
                </View>
              ))}
              {comments.length === 0 ? <Text color="muted">Start the conversation.</Text> : null}
            </ScrollView>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <TextInput accessibilityLabel="Write a comment" value={commentDraft} onChangeText={setCommentDraft} maxLength={500}
                placeholder="Add a comment…" placeholderTextColor={t.colors.text.subtle}
                style={{ flex: 1, minHeight: 44, paddingHorizontal: 14, borderRadius: 999, backgroundColor: t.colors.surface.sunken, color: t.colors.text.body }} />
              <IconButton icon="send" label="Send comment" variant="primary" size="md" disabled={busy || !commentDraft.trim()} onPress={sendComment} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
