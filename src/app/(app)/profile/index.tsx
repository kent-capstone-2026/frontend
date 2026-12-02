import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";

import { getReaderProfile, listLibrary, type LibraryItem, type ReaderProfile } from "@/api";
import { useAuth } from "@/auth/AuthContext";
import { useCachedState } from "@/useCachedState";
import { workId } from "@/library/shelves";
import { FavouritesCarousel } from "@/profile/FavouritesCarousel";
import { TutorialHint } from "@/tutorial/TutorialHint";
import { useTutorialHint } from "@/tutorial/useTutorialHint";
import { ProfileActivity } from "@/profile/ProfileActivity";
import { ProfileCard } from "@/profile/ProfileCard";
import { useProfile } from "@/profile/ProfileContext";
import { BookCover, Button, IconButton, Screen, Spinner, Text, useBreakpoint } from "@/ui";

export default function ProfileScreen() {
  const router = useRouter();
  const { width, gutter } = useBreakpoint();
  const [columnWidth, setColumnWidth] = useState(0);
  const { profile, loading, error: profileError, reload } = useProfile();
  const [coverWidth, setCoverWidth] = useState(88);
  const [items] = useCachedState<LibraryItem[] | null>("/library", null);
  const [error, setError] = useState<string | null>(null);
  const { signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  useEffect(() => { listLibrary().catch((e: Error) => setError(e.message)); }, []);
  // The book you're on, your reading goal and your posts.
  const [activity, setActivity] = useState<ReaderProfile | null>(null);
  const loadActivity = useCallback(() => {
    getReaderProfile("me").then(setActivity, (e: Error) => setError(e.message));
  }, []);
  useFocusEffect(loadActivity);
  const pinned = (items ?? []).filter((book) => book.favourite);

  const rowWidth = Math.max(columnWidth, Math.min(width - gutter * 2, 1120, pinned.length * (coverWidth + 12) + 12));

  const swipeHint = useTutorialHint("pinned-favourites-swipe", columnWidth > 0 && pinned.length * (coverWidth + 12) - 12 > rowWidth - 24 + 1);

  if (loading) return <Screen>{profileError ? <><Text color="danger">{profileError}</Text><Button onPress={reload}>Try again</Button></> : <Spinner label="Loading your profile" />}</Screen>;

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 18 }}>
        <IconButton icon="arrow-left" label="Back to Home" size="sm" onPress={() => router.navigate("/")} />
        <Text variant="label" style={{ flex: 1, textAlign: "center" }}>Profile</Text>
        <Button variant="ghost" size="sm" onPress={() => router.push("/profile/edit")}>Edit</Button>
      </View>
      <ProfileCard profile={profile} books={items ?? undefined} />
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 24, marginBottom: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10, flexWrap: "wrap", flex: 1 }}>
          <Text variant="h2">Pinned favourites</Text>
          <Text variant="bodySm" color="muted">{pinned.length} {pinned.length === 1 ? "book" : "books"}</Text>
        </View>
        <Button variant="ghost" size="sm" onPress={() => router.push("/library?tab=favourites")}>Change</Button>
      </View>
      <View onLayout={(event) => {
        setColumnWidth(event.nativeEvent.layout.width);
        setCoverWidth(Math.floor((event.nativeEvent.layout.width - 48) / 3));
      }}>
        <View style={{ width: rowWidth || "100%", alignSelf: "center", paddingHorizontal: 12 }}>
        <FavouritesCarousel itemWidth={coverWidth} onScroll={swipeHint.visible ? swipeHint.complete : undefined}>
        {pinned.map((book) => (
          <View key={book.id} style={{ width: coverWidth, flexShrink: 0 }}>
            <Pressable accessibilityRole="link" accessibilityLabel={`Open ${book.book_name}`} onPress={() => {
              const id = workId(book);
              router.push(id ? `/book/${id}` : "/library?tab=favourites");
            }}>
              <BookCover src={book.cover_url ?? undefined} title={book.book_name} author={book.authors.join(", ")} width={coverWidth} />
            </Pressable>
            <Text variant="label" numberOfLines={2} style={{ marginTop: 8 }}>{book.book_name}</Text>
            <Text variant="bodySm" color="muted" numberOfLines={1}>{book.authors.join(", ")}</Text>
          </View>
        ))}
        </FavouritesCarousel>
        {swipeHint.visible ? <TutorialHint text="Swipe" /> : null}
        </View>
        {pinned.length === 0 ? <Text color="muted">Choose your favourite books to pin them here.</Text> : null}
      </View>
      {activity ? <ProfileActivity profile={activity} onChange={loadActivity} /> : <Spinner label="Loading your posts" style={{ alignSelf: "center", marginTop: 24 }} />}
      {error ? <Text color="danger">{error}</Text> : null}
      {/* Signing out swaps this whole screen for the sign-in page, so there is nothing to reset on success. */}
      <Button
        variant="outline"
        icon="log-out"
        fullWidth
        loading={signingOut}
        onPress={() => {
          setSigningOut(true);
          signOut().catch((e: Error) => {
            setError(e.message);
            setSigningOut(false);
          });
        }}
        style={{ marginTop: 32 }}
      >
        Sign out
      </Button>
    </Screen>
  );
}
