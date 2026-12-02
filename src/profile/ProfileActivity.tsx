/**
 * The lower half of a profile, yours or another reader's: the book they're on, their reading
 * goal for the year, then their posts, pinned ones (up to three) on top.
 */
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { CommentsModal, confirmAction, FeedCard } from "@/app/(app)/community";
import { addToLibrary, deletePost, getReaderPosts, setLiked, setPinned, setReadingGoal, votePoll, type CommunityPost, type ReaderProfile } from "@/api";
import { progressOf, progressText, workId } from "@/library/shelves";
import { BookCover, Button, Card, Dialog, Input, ProgressBar, Text, useTheme } from "@/ui";

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

function ReadingCard({ profile }: { profile: ReaderProfile }) {
  const router = useRouter();
  const book = profile.reading!;
  const id = workId(book);
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`Open ${book.book_name}`} disabled={!id} onPress={() => id && router.push({ pathname: "/book/[id]", params: { id } })}>
      <Card padding={14}>
        <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
          <BookCover title={book.book_name} author={book.authors[0]} src={book.cover_url ?? undefined} width={56} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="eyebrow">{profile.is_me ? "You're reading" : "Currently reading"}</Text>
            <Text variant="label" numberOfLines={2} style={{ fontSize: 16, lineHeight: 20 }}>{book.book_name}</Text>
            {book.authors.length ? <Text variant="bodySm" color="muted" numberOfLines={1}>{book.authors.join(", ")}</Text> : null}
            <ProgressBar value={progressOf(book)} size="sm" label={progressText(book)} style={{ marginTop: 4 }} />
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

function GoalCard({ profile, onChange }: { profile: ReaderProfile; onChange: () => void }) {
  const t = useTheme();
  const { year, target, finished } = profile.goal;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const number = Number(draft);
  const valid = Number.isInteger(number) && number >= 1 && number <= 500;

  async function save(value: number | null) {
    setBusy(true);
    setError(null);
    try {
      await setReadingGoal(value);
      setEditing(false);
      onChange();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // Someone else with no goal: show what they've finished, if anything.
  if (!profile.is_me && !target) {
    if (!finished) return null;
    return (
      <Card padding={14}>
        <Text variant="label">{finished} {finished === 1 ? "book" : "books"} finished in {year}</Text>
      </Card>
    );
  }

  return (
    <>
      <Card padding={14} style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Text variant="eyebrow">{year} reading goal</Text>
            <Text variant="label" style={{ fontSize: 16, marginTop: 2 }}>
              {target ? `${finished} of ${target} books` : `${finished} ${finished === 1 ? "book" : "books"} finished so far`}
            </Text>
          </View>
          {profile.is_me ? (
            <Button
              size="sm"
              variant={target ? "ghost" : "primary"}
              onPress={() => {
                setDraft(target ? String(target) : "");
                setError(null);
                setEditing(true);
              }}
            >
              {target ? "Change" : "Set a goal"}
            </Button>
          ) : null}
        </View>
        {target ? (
          <>
            <ProgressBar value={Math.min(finished, target)} max={target} tone={finished >= target ? "ochre" : "moss"} />
            {finished >= target ? <Text variant="bodySm" color={t.palette.ochre[500]}>Goal reached. Nice reading!</Text> : null}
          </>
        ) : null}
      </Card>
      <Dialog
        open={editing}
        title={`Books to read in ${year}`}
        description="Books you mark as finished this year count toward it."
        onClose={() => (busy ? undefined : setEditing(false))}
        actions={
          <>
            {target ? <Button variant="ghost" disabled={busy} onPress={() => save(null)}>Remove goal</Button> : null}
            <Button loading={busy} disabled={!valid} onPress={() => save(number)}>Save</Button>
          </>
        }
      >
        <Input label="Books" keyboardType="number-pad" value={draft} onChangeText={setDraft} placeholder="e.g. 24" error={draft && !valid ? "Enter a number from 1 to 500" : undefined} />
        {error ? <Text color={t.colors.danger}>{error}</Text> : null}
      </Dialog>
    </>
  );
}

export function ProfileActivity({ profile, onChange }: { profile: ReaderProfile; onChange: () => void }) {
  const t = useTheme();
  const [pinned, setPinnedPosts] = useState(profile.pinned);
  const [posts, setPosts] = useState(profile.posts);
  const [loadedFrom, setLoadedFrom] = useState(profile);
  const [saved, setSaved] = useState<string[]>([]);
  const [commentPost, setCommentPost] = useState<CommunityPost | null>(null);
  const [more, setMore] = useState(profile.posts.length + profile.pinned.length < profile.post_count);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A fresh profile (after pinning, say) replaces what's on screen.
  if (loadedFrom !== profile) {
    setLoadedFrom(profile);
    setPinnedPosts(profile.pinned);
    setPosts(profile.posts);
    setMore(profile.posts.length + profile.pinned.length < profile.post_count);
  }

  const replace = (post: CommunityPost) => {
    setPinnedPosts((all) => all.map((p) => (p.id === post.id ? post : p)));
    setPosts((all) => all.map((p) => (p.id === post.id ? post : p)));
  };

  async function act(action: () => Promise<void>) {
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  const card = (post: CommunityPost) => (
    <FeedCard
      key={post.id}
      post={post}
      showPinned
      saved={saved.includes(post.id)}
      onLike={() => act(async () => {
        replace({ ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) });
        replace(await setLiked(post.id, !post.liked));
      })}
      onComment={() => setCommentPost(post)}
      onSave={() => act(async () => {
        if (!post.book?.open_library_key) return;
        await addToLibrary(post.book.open_library_key, { readingProgress: "not_started" });
        setSaved((all) => [...all, post.id]);
      })}
      onVote={(option) => act(async () => replace(await votePoll(post.id, option)))}
      onDelete={() => act(async () => {
        if (!(await confirmAction("Delete this post?", "Its likes and comments go with it.", "Delete"))) return;
        await deletePost(post.id);
        onChange();
      })}
      onPin={profile.is_me ? () => act(async () => {
        await setPinned(post.id, !post.pinned);
        onChange();
      }) : undefined}
    />
  );

  async function loadMore() {
    setLoadingMore(true);
    await act(async () => {
      const next = await getReaderPosts(profile.reader.id, posts[posts.length - 1]?.id);
      setPosts((all) => [...all, ...next]);
      // A short page is the last one (the API sends 20 at a time).
      if (next.length < 20) setMore(false);
    });
    setLoadingMore(false);
  }

  return (
    <View style={{ gap: 12, marginTop: 24 }}>
      {profile.reading ? <ReadingCard profile={profile} /> : null}
      <GoalCard profile={profile} onChange={onChange} />

      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10, marginTop: 12 }}>
        <Text variant="h2">Posts</Text>
        <Text variant="bodySm" color="muted">{profile.post_count}</Text>
      </View>
      {profile.is_me && posts.length + pinned.length > 0 && pinned.length === 0 ? (
        <Text variant="bodySm" color="muted">Pin up to three posts to keep them at the top of your profile.</Text>
      ) : null}
      {error ? <Text color={t.colors.danger}>{error}</Text> : null}
      {pinned.map(card)}
      {posts.map(card)}
      {pinned.length + posts.length === 0 ? (
        <Card variant="sunken" padding={16}>
          <Text color="muted">{profile.is_me ? "Your posts will show up here. Share one from Community." : "No posts yet."}</Text>
        </Card>
      ) : null}
      {more ? (
        <Button variant="ghost" loading={loadingMore} onPress={loadMore} style={{ alignSelf: "center" }}>
          Show older posts
        </Button>
      ) : null}

      <CommentsModal
        post={commentPost}
        onClose={() => setCommentPost(null)}
        onChanged={(count, latest) => {
          if (!commentPost) return;
          const update = (p: CommunityPost) => (p.id === commentPost.id ? { ...p, comments: count, latest_comment: latest } : p);
          setPinnedPosts((all) => all.map(update));
          setPosts((all) => all.map(update));
        }}
      />
    </View>
  );
}
