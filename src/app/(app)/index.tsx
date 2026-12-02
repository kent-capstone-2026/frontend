/**
 * Home: a greeting, continue reading, the reader's book picks, then the feed (new releases,
 * best sellers, today's trivia and community, genre charts).
 *
 * Design: design-system/ui_kits/app/HomeScreen.jsx
 */
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { addToLibrary, dismissPick, listLibrary, listPicks, PICKS_PATH, resetPicks, type BookPick, type BookPicks, type LibraryItem } from "@/api";
import { HomeFeed } from "@/home/HomeFeed";
import { BookLink } from "@/library/BookLink";
import { progressOf, progressText, shelfOf, workId } from "@/library/shelves";
import { useProfile } from "@/profile/ProfileContext";
import { useCachedState } from "@/useCachedState";
import { Avatar, Badge, BookCover, Button, Card, Dialog, Icon, IconButton, ProgressBar, Screen, Spinner, Text, useBreakpoint, useTheme } from "@/ui";

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

/** "Good evening, Ada": by the clock on the reader's own device. */
function greeting(name: string) {
  const hour = new Date().getHours();
  const time = hour < 5 ? "Up late" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = name.trim().split(/\s+/)[0];
  return first ? `${time}, ${first}` : time;
}

/** Why the list is the popular one: the shelf is short, or it is long but made of books we have no reading data for. */
function popularText(picks: BookPicks) {
  if (picks.own > picks.known && picks.own >= picks.needed) {
    return `Popular with readers. We have reading data for ${picks.known} of your ${picks.own} books so far, and picks of your own need ${picks.needed}.`;
  }
  return "Popular with readers. Add a few books to your library for picks of your own.";
}

function reasonText(pick: BookPick, picks: BookPicks) {
  if (!pick.reason) return popularText(picks);
  if (pick.reason.kind === "loved") return `Because you loved ${pick.reason.book_name}.`;
  return pick.reason.kind === "rated" ? `Because you rated ${pick.reason.book_name}.` : `Because ${pick.reason.book_name} is on your shelf.`;
}

function whyText(pick: BookPick, picks: BookPicks) {
  if (pick.match === null || !pick.reason) {
    const known = picks.own > picks.known ? ` So far we have reading data for ${picks.known} of your ${picks.own} books.` : "";
    return `These are the books readers liked most. Once your library has ${picks.needed || "a few"} books we have reading data for, your picks are worked out from your own shelf, favourites and ratings.${known}`;
  }
  return `Readers whose shelves look like yours picked this one up, and we expect you to enjoy it about ${pick.match}%. Among your books it sits closest to ${pick.reason.book_name}.`;
}

export default function HomeScreen() {
  const t = useTheme();
  const { isPhone } = useBreakpoint();
  const router = useRouter();
  const { profile } = useProfile();
  const [why, setWhy] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const onBrand = t.colors.text.onBrand;
  // The same cached library the Library tab uses; the book shown is the one it calls current.
  const [library] = useCachedState<LibraryItem[] | null>("/library", null);
  const current = library?.find((book) => shelfOf(book.reading_progress) === "reading");

  const [fetched] = useCachedState<BookPicks | null>(PICKS_PATH, null);
  // Every button here changes what the server would pick next, and every change refetches the
  // cached list. So from the first tap until the screen is opened again, the list on screen is
  // held still and the books acted on are only taken out of it.
  const [held, setHeld] = useState<BookPicks | null>(null);
  const [gone, setGone] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback((fresh = false) => {
    setHeld(null);
    setGone([]);
    setSaved([]);
    setChosen(null);
    setWhy(false);
    setError(null);
    setLoadError(null);
    listPicks(fresh).catch((e) => setLoadError(errorMessage(e)));
  }, []);
  useFocusEffect(useCallback(() => {
    listLibrary().catch(() => undefined);
    load();
  }, [load]));

  const picks = held ?? fetched;
  const visible = picks?.picks.filter((book) => !gone.includes(book.open_library_key)) ?? [];
  const pick = visible.find((book) => book.open_library_key === chosen) ?? visible[0];
  const others = visible.filter((book) => book !== pick);
  const personal = picks?.mode === "personal";

  async function run(action: () => Promise<unknown>, done: () => void) {
    setHeld((list) => list ?? fetched);
    setBusy(true);
    setError(null);
    try {
      await action();
      done();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const wantToRead = (book: BookPick) =>
    run(() => addToLibrary(book.open_library_key, { readingProgress: "not_started" }), () => setSaved((keys) => [...keys, book.open_library_key]));
  const notForMe = (book: BookPick) =>
    run(() => dismissPick(workId(book) ?? book.open_library_key), () => {
      setGone((keys) => [...keys, book.open_library_key]);
      setChosen(null);
      setWhy(false);
    });
  const bringBack = () => run(resetPicks, () => load(true));

  return (
    <Screen width="content" contentStyle={{ paddingBottom: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Text variant="h2" style={{ fontSize: 25 }}>Bookbinding</Text>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <IconButton icon="search" label="Search books" size="sm" onPress={() => router.navigate("/scan?tab=manual")} />
          <IconButton icon="bell" label="Notifications" size="sm" onPress={() => setNotifications(true)} />
          <Pressable accessibilityRole="button" accessibilityLabel="Profile" onPress={() => router.navigate("/profile")}>
            <Avatar name={profile.name} tone={profile.avatarTone} src={profile.photo} size={36} />
          </Pressable>
        </View>
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text variant="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</Text>
        <Text variant="h2" style={{ fontSize: 26, lineHeight: 32 }}>{greeting(profile.name)}</Text>
      </View>

      {current ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Continue ${current.book_name}`}
          onPress={() => {
            const id = workId(current);
            if (id) router.push(`/book/${id}`);
            else router.navigate("/library");
          }}
        >
          <Card padding={10} style={{ marginBottom: 26 }}>
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <BookCover title={current.book_name} author={current.authors[0]} src={current.cover_url ?? undefined} width={44} />
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                  <Text variant="label" numberOfLines={1} style={{ flex: 1 }}>{current.book_name}</Text>
                  <Text variant="numeral" color="muted" style={{ fontSize: 12 }}>{progressText(current)}</Text>
                </View>
                <ProgressBar value={progressOf(current)} size="sm" />
              </View>
              <Icon name="chevron-right" size={18} color={t.palette.bark[400]} />
            </View>
          </Card>
        </Pressable>
      ) : null}

      <Text variant="eyebrow">{picks && !personal ? "Popular with readers" : "Picked for you · today"}</Text>
      <Text variant="h3" style={{ marginBottom: 14 }}>Your next read</Text>

      {!picks ? (
        loadError ? (
          <Card variant="outline">
            <Text color={t.colors.danger}>{loadError}</Text>
            <Button variant="ghost" size="sm" onPress={() => load(true)} style={{ marginTop: 8 }}>Try again</Button>
          </Card>
        ) : (
          <Spinner label="Finding your picks" style={{ alignSelf: "center", marginTop: 40 }} />
        )
      ) : pick ? (
        <Card variant="brand" shape="leaf" padding={isPhone ? 18 : 24}>
          <View style={{ flexDirection: "row", gap: 16 }}>
            <BookLink workId={workId(pick) ?? undefined} title={pick.book_name}>
              <BookCover title={pick.book_name} author={pick.authors[0]} src={pick.cover_url ?? undefined} width={isPhone ? 112 : 160} />
            </BookLink>
            <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
              {pick.match !== null ? (
                <Badge tone="ochre" variant="solid" icon="sparkles">{`${pick.match}% match`}</Badge>
              ) : (
                <Badge tone="ochre" variant="solid" icon="trending-up">Popular</Badge>
              )}
              <Text variant="h2" color={onBrand} style={{ fontSize: isPhone ? 25 : 32, lineHeight: isPhone ? 28 : 36, marginTop: 4 }}>{pick.book_name}</Text>
              <Text variant="bodySm" color={t.palette.moss[100]}>{pick.authors.join(", ")}</Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 8, backgroundColor: "rgba(0,0,0,0.16)", borderRadius: t.radius.md, padding: 12, marginTop: 16 }}>
            <Icon name="git-branch" size={16} color={onBrand} style={{ marginTop: 2 }} />
            <Text variant="bodySm" color={onBrand} style={{ flex: 1, lineHeight: 21 }}>{reasonText(pick, picks)}</Text>
          </View>
          {why ? (
            <Text variant="bodySm" color={t.palette.moss[100]} style={{ marginTop: 12, lineHeight: 21 }}>{whyText(pick, picks)}</Text>
          ) : null}
          {error ? <Text variant="bodySm" color={onBrand} style={{ marginTop: 12 }}>{error}</Text> : null}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
            {saved.includes(pick.open_library_key) ? (
              <Button size="sm" variant="outline" icon="check" disabled style={{ flex: 1, paddingHorizontal: 8 }}>On your list</Button>
            ) : (
              <Button size="sm" variant="highlight" icon="bookmark-plus" disabled={busy} onPress={() => wantToRead(pick)} style={{ flex: 1, paddingHorizontal: 8 }}>Want to read</Button>
            )}
            <Button
              size="sm"
              variant="outline"
              icon="shopping-bag"
              onPress={() => {
                const id = workId(pick);
                if (id) router.push(`/book/${id}`);
              }}
              style={{ flex: 1 }}
            >
              Get it
            </Button>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16 }}>
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => notForMe(pick)} style={{ flexDirection: "row", gap: 6, alignItems: "center", minHeight: 28 }}>
              <Icon name="thumbs-down" size={15} color={t.palette.moss[100]} />
              <Text variant="bodySm" color={t.palette.moss[100]}>Not for me</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: why }} onPress={() => setWhy(!why)} style={{ flexDirection: "row", gap: 4, alignItems: "center", minHeight: 28 }}>
              <Text variant="bodySm" color={t.palette.moss[100]}>Why this pick?</Text>
              <Icon name={why ? "chevron-up" : "chevron-down"} size={14} color={t.palette.moss[100]} />
            </Pressable>
          </View>
        </Card>
      ) : (
        <Card>
          <Text variant="h3">{picks.picks.length ? "That's everything for now" : "No picks yet"}</Text>
          <Text color="muted" style={{ marginTop: 8 }}>
            {picks.picks.length ? "Ask for another round, or bring back the books you turned down." : "Add a few books to your library and your picks will show up here."}
          </Text>
          {error ? <Text variant="bodySm" color={t.colors.danger} style={{ marginTop: 8 }}>{error}</Text> : null}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
            <Button variant="outline" size="sm" disabled={busy} onPress={() => load(true)}>Show more picks</Button>
            <Button variant="ghost" size="sm" disabled={busy} onPress={bringBack}>Reset picks</Button>
          </View>
        </Card>
      )}

      {others.length ? (
        <>
          <Text variant="h3" style={{ marginTop: 28, marginBottom: 12 }}>{personal ? "More picks for you" : "More popular books"}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 8 }}>
            {others.map((book) => (
              <Pressable
                key={book.open_library_key}
                accessibilityRole="button"
                accessibilityLabel={`Show ${book.book_name}`}
                onPress={() => {
                  setChosen(book.open_library_key);
                  setWhy(false);
                  setError(null);
                }}
                style={{ width: 104, gap: 6 }}
              >
                <BookCover title={book.book_name} author={book.authors[0]} src={book.cover_url ?? undefined} width={104} />
                <Text variant="label" numberOfLines={2} style={{ fontSize: 13, lineHeight: 17 }}>{book.book_name}</Text>
                <Text variant="bodySm" color="muted" numberOfLines={1} style={{ fontSize: 12 }}>{book.match !== null ? `${book.match}% match` : book.authors[0] ?? ""}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : null}

      <HomeFeed />

      <Dialog open={notifications} title="Notifications" description="You’re all caught up. New reading updates will appear here." onClose={() => setNotifications(false)} actions={<Button variant="outline" onPress={() => setNotifications(false)}>Close</Button>} />
    </Screen>
  );
}
