/**
 * The user's shelf: the book they're reading, then every book on a shelf tab (reading, want to
 * read, finished, digital), newest first. Tapping a cover opens its shelf and favourite controls.
 *
 * Design: design-system/ui_kits/app/LibraryScreen.jsx
 */
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import {
  clearLibrary,
  listLibrary,
  listScans,
  removeFromLibrary,
  updateLibraryEntry,
  setFavourite,
  type LibraryItem,
  type ScanSummary,
} from "@/api";
import { useCachedState } from "@/useCachedState";
import { useAuth } from "@/auth/AuthContext";
import {
  progressOf,
  progressFor,
  PROGRESS_LABEL,
  SHELF_LABEL,
  shelfOf,
  workId,
  type Shelf,
} from "@/library/shelves";
import {
  BookCover,
  Button,
  Card,
  Dialog,
  IconButton,
  Icon,
  Screen,
  Spinner,
  Tabs,
  Text,
  toneOf,
  useTheme,
} from "@/ui";

type Tab = "all" | Shelf | "digital" | "favourites";

const COLUMNS = 3;
const GAP = 14;

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

function CurrentlyReading({
  book,
  onPress,
}: {
  book: LibraryItem;
  onPress: () => void;
}) {
  const t = useTheme();
  const percent = progressOf(book);
  const author = book.authors.join(", ");
  return (
    <Card
      variant="brand"
      shape="leaf"
      padding={18}
      onPress={onPress}
      accessibilityLabel={`Open ${book.book_name}`}
    >
      <View style={{ flexDirection: "row", gap: 16 }}>
        <BookCover
          width={86}
          title={book.book_name}
          author={author}
          src={book.cover_url ?? undefined}
          tone={toneOf(book.book_name)}
        />
        <View style={{ flex: 1, justifyContent: "space-between", gap: 10 }}>
          <View style={{ gap: 4 }}>
            <Text variant="eyebrow" color={t.palette.moss[100]}>
              Currently reading
            </Text>
            <Text variant="h2" color="onBrand" numberOfLines={2}>
              {book.book_name}
            </Text>
            <Text
              variant="bodySm"
              color="onBrand"
              numberOfLines={1}
              style={{ opacity: 0.85 }}
            >
              {author}
            </Text>
          </View>
          <View style={{ gap: 6 }}>
            <View
              style={{
                height: 8,
                borderRadius: t.radius.pill,
                backgroundColor: "rgba(0,0,0,0.2)",
              }}
            >
              <View
                style={{
                  width: `${percent}%`,
                  height: "100%",
                  borderRadius: t.radius.pill,
                  backgroundColor: t.palette.ochre[300],
                }}
              />
            </View>
            <Text
              style={{
                fontFamily: t.font("mono", "medium"),
                fontSize: 12,
                lineHeight: 14,
                color: t.colors.text.onBrand,
                opacity: 0.9,
              }}
            >
              {book.progress_percent != null ? `${PROGRESS_LABEL[book.reading_progress]} · ${book.progress_percent}%` : PROGRESS_LABEL[book.reading_progress]}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

export default function LibraryScreen() {
  const t = useTheme();
  const router = useRouter();
  const { signOut } = useAuth();
  const [items, setItems] = useCachedState<LibraryItem[] | null>("/library", null);
  const [openScans, setOpenScans] = useState<ScanSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab: Tab = ["all", "favourites", "reading", "want", "finished", "digital"].includes(params.tab ?? "") ? params.tab as Tab : "all";
  const [gridWidth, setGridWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [askingClear, setAskingClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [, scans] = await Promise.all([listLibrary(), listScans()]);
      // Scans still running or waiting for review, so the user can pick them back up.
      setOpenScans(
        scans.filter(
          (s) =>
            s.status === "queued" ||
            s.status === "processing" ||
            (s.status === "ready" && !s.confirmed_at),
        ),
      );
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  // Reload whenever the screen comes back into view (after a scan is confirmed or a book page
  // changed a shelf, for example).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function clearAll() {
    setClearing(true);
    try {
      await clearLibrary();
      setAskingClear(false);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setClearing(false);
    }
  }

  function open(book: LibraryItem) {
    setSelected((id) => id === book.id ? null : book.id);
  }

  async function change(action: () => Promise<LibraryItem | void>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await action();
      if (updated) setItems((all) => all?.map((book) => book.id === updated.id ? updated : book) ?? null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const current = items?.find((b) => shelfOf(b.reading_progress) === "reading");
  const count = (s: Tab) =>
    (items ?? []).filter((b) =>
      s === "favourites" ? b.favourite : s === "digital" ? b.digital : shelfOf(b.reading_progress) === s,
    ).length;
  const shown = (items ?? []).filter(
    (b) =>
      tab === "all" ||
      (tab === "favourites" ? b.favourite : tab === "digital" ? b.digital : shelfOf(b.reading_progress) === tab),
  );
  const tabs = [
    { value: "all", label: "All" },
    { value: "favourites", label: "Favourites", count: count("favourites") },
    { value: "reading", label: "Reading", count: count("reading") },
    { value: "want", label: "Want to read", count: count("want") },
    { value: "finished", label: "Finished", count: count("finished") },
    ...(count("digital") > 0
      ? [{ value: "digital", label: "Digital", count: count("digital") }]
      : []),
  ];
  const coverWidth = gridWidth
    ? Math.floor((gridWidth - GAP * (COLUMNS - 1)) / COLUMNS)
    : 0;

  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 18,
        }}
      >
        <Text variant="h1">Library</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <IconButton
            icon="search"
            label="Add a book"
            size="sm"
            onPress={() => router.push("/scan?tab=manual")}
          />
          <IconButton
            icon="scan-line"
            label="Scan a shelf"
            size="sm"
            onPress={() => router.push("/scan")}
          />
          <IconButton
            icon="users"
            label="Community"
            size="sm"
            onPress={() => router.push("/community")}
          />
          <IconButton
            icon="brain"
            label="Games"
            size="sm"
            onPress={() => router.push("/games")}
          />
        </View>
      </View>

      {openScans.length > 0 ? (
        <Card variant="ochre" shape="leaf" style={{ marginBottom: 16 }}>
          <Text variant="label">
            {openScans.length === 1
              ? "A scan is waiting for you"
              : `${openScans.length} scans are waiting for you`}
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginTop: 10,
            }}
          >
            {openScans.map((scan) => (
              <Button
                key={scan.id}
                size="sm"
                variant="outline"
                icon={scan.status === "ready" ? "list-checks" : "loader"}
                onPress={() => router.push(`/scan/${scan.id}`)}
              >
                {scan.status === "ready"
                  ? `Review ${scan.item_count} books`
                  : "Still reading…"}
              </Button>
            ))}
          </View>
        </Card>
      ) : null}

      {error ? (
        <Card variant="outline" style={{ marginBottom: 16 }}>
          <Text color={t.colors.danger}>{error}</Text>
          <Button
            variant="ghost"
            size="sm"
            onPress={load}
            style={{ marginTop: 8 }}
          >
            Try again
          </Button>
        </Card>
      ) : null}

      {items === null ? (
        <Spinner
          label="Loading your library"
          style={{ alignSelf: "center", marginTop: 40 }}
        />
      ) : items.length === 0 ? (
        <Card variant="brand" shape="leaf">
          <Text variant="eyebrow" color="onBrand">
            Empty shelf
          </Text>
          <Text variant="h2" color="onBrand">
            Point your camera at a bookshelf
          </Text>
          <Text color="onBrand" style={{ marginTop: 8, marginBottom: 16 }}>
            Take a photo of the spines and we will read the titles, look each
            one up, and let you check the list before anything is added.
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <Button
              variant="highlight"
              icon="camera"
              onPress={() => router.push("/scan")}
            >
              Scan your first shelf
            </Button>
            <Button
              variant="outline"
              icon="plus"
              onPress={() => router.push("/scan?tab=manual")}
            >
              Add one by hand
            </Button>
          </View>
        </Card>
      ) : (
        <>
          {current ? (
            <CurrentlyReading
              book={current}
              onPress={() => {
                // Its book page; a book added by hand has none, so show its options in the grid.
                const id = workId(current);
                if (id) router.push(`/book/${id}`);
                else {
                  router.setParams({ tab: "all" });
                  open(current);
                }
              }}
            />
          ) : null}

          <View
            style={{
              flexDirection: "row",
              alignItems: "baseline",
              justifyContent: "space-between",
              marginTop: 26,
              marginBottom: 6,
            }}
          >
            <Text variant="h1" style={{ fontSize: 30, lineHeight: 34 }}>
              Your shelves
            </Text>
            <Text variant="numeral" color="muted" style={{ fontSize: 13 }}>
              {items.length} {items.length === 1 ? "book" : "books"}
            </Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Tabs
              variant="underline"
              items={tabs}
              value={tab}
              onChange={(v) => { router.setParams({ tab: v }); setSelected(null); }}
            />
          </ScrollView>

          <View
            onLayout={(e) => setGridWidth(e.nativeEvent.layout.width)}
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              columnGap: GAP,
              rowGap: 20,
              marginTop: 18,
            }}
          >
            {coverWidth > 0 &&
              shown.map((book) => (
                <View key={book.id} style={{ width: coverWidth, gap: 8 }}>
                  <View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Manage ${book.book_name}`}
                      accessibilityState={{ expanded: selected === book.id }}
                      onPress={() => open(book)}
                    >
                      <BookCover
                        width={coverWidth}
                        title={book.book_name}
                        author={book.authors[0]}
                        src={book.cover_url ?? undefined}
                        tone={book.custom ? "paper" : toneOf(book.book_name)}
                      />
                    </Pressable>
                    {selected === book.id ? (
                      // A column, so nothing overlaps on a phone-sized cover: delete and pin on top,
                      // buy in the middle, shelves at the bottom. Tapping the dark area closes it.
                      <View style={{ position: "absolute", inset: 0, padding: 6, justifyContent: "space-between", backgroundColor: "rgba(0,0,0,0.62)", borderRadius: 5 }}>
                        <Pressable accessibilityRole="button" accessibilityLabel={`Close options for ${book.book_name}`} onPress={() => setSelected(null)} style={{ position: "absolute", inset: 0 }} />
                        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                          <IconButton
                            icon="trash"
                            label={`Remove ${book.book_name}`}
                            size="sm"
                            disabled={busy}
                            onPress={() => change(async () => {
                              await removeFromLibrary(book.id);
                              setItems((all) => all?.filter((item) => item.id !== book.id) ?? null);
                              setSelected(null);
                            })}
                          />
                          <IconButton
                            icon={book.favourite ? "pin-off" : "pin"}
                            label={book.favourite ? `Unpin ${book.book_name}` : `Pin ${book.book_name}`}
                            size="sm"
                            disabled={busy}
                            onPress={() => change(() => setFavourite(book.id, !book.favourite))}
                          />
                        </View>
                        <View style={{ alignItems: "center" }} pointerEvents="box-none">
                          {workId(book) ? (
                            coverWidth < 140 ? (
                              <IconButton icon="shopping-bag" label={`Buy ${book.book_name}`} size="sm" onPress={() => router.push(`/book/${workId(book)}`)} style={{ alignSelf: "center" }} />
                            ) : (
                              <Button size="sm" variant="outline" icon="shopping-bag" onPress={() => router.push(`/book/${workId(book)}`)}>Buy</Button>
                            )
                          ) : (
                            <Text color="onBrand" variant="bodySm" align="center">Added by hand</Text>
                          )}
                        </View>
                        <View style={{ flexDirection: "row", gap: 2 }}>
                          {(["want", "reading", "finished"] as Shelf[]).map((shelf) => (
                            <Pressable
                              key={shelf}
                              accessibilityRole="button"
                              accessibilityLabel={SHELF_LABEL[shelf]}
                              accessibilityState={{ selected: shelfOf(book.reading_progress) === shelf, disabled: busy }}
                              disabled={busy}
                              onPress={() => change(() => updateLibraryEntry(book.id, progressFor(shelf, book.reading_progress)))}
                              style={{ flex: 1, minHeight: 44, paddingVertical: 6, borderRadius: 6, alignItems: "center", justifyContent: "center", gap: 3, backgroundColor: shelfOf(book.reading_progress) === shelf ? t.palette.moss[600] : "rgba(0,0,0,0.45)" }}
                            >
                              <Icon name={shelf === "want" ? "bookmark" : shelf === "reading" ? "book-open" : "check"} size={16} color={t.colors.text.onBrand} />
                              <Text color="onBrand" style={{ fontSize: coverWidth < 140 ? 9 : 12, lineHeight: 14 }}>
                                {shelf === "want" ? "To read" : shelf === "finished" ? "Done" : "Reading"}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      </View>
                    ) : book.favourite ? <View pointerEvents="none" style={{ position: "absolute", top: 6, right: 6 }}><View style={{ backgroundColor: t.colors.surface.card, borderRadius: 12, padding: 6 }}><Icon name="pin" size={14} /></View></View> : null}
                  </View>
                  <Text variant="label" numberOfLines={2} style={{ fontSize: 13, lineHeight: 16 }}>{book.book_name}</Text>

                </View>
              ))}
          </View>
          {shown.length === 0 ? (
            <Text color="muted" style={{ marginTop: 8 }}>
              {tab === "favourites" ? "No favourites yet. Open All and tap a cover to pin a book." : "Nothing on this shelf yet."}
            </Text>
          ) : null}
        </>
      )}

      <Card variant="sunken" padding={18} style={{ marginTop: 26, gap: 12 }}>
        <View>
          <Text variant="label">Got a new book?</Text>
          <Text variant="bodySm" color="muted">
            Add it by hand, snap a whole shelf, or bring in your Audible
            library.
          </Text>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Button
            size="sm"
            icon="book-open"
            onPress={() => router.push("/scan?tab=manual")}
          >
            Book
          </Button>
          <Button
            size="sm"
            variant="outline"
            icon="library"
            onPress={() => router.push("/scan")}
          >
            Shelf
          </Button>
          <Button
            size="sm"
            variant="outline"
            icon="headphones"
            onPress={() => router.push("/audible")}
          >
            Audible
          </Button>
        </View>
      </Card>

      <View style={{ marginTop: 32, alignItems: "center", gap: 8 }}>
        {items && items.length > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            icon="trash"
            onPress={() => setAskingClear(true)}
          >
            Delete library
          </Button>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          onPress={() => router.push("/ui-kit")}
        >
          UI kit
        </Button>
        <Button variant="ghost" size="sm" icon="log-out" onPress={signOut}>
          Sign out
        </Button>
        <Text
          variant="bodySm"
          color="subtle"
          style={{ color: t.colors.text.subtle }}
        >
          Covers from Open Library
        </Text>
      </View>

      <Dialog
        open={askingClear}
        title="Delete your whole library?"
        description={`All ${items?.length ?? 0} books come off your shelf. Scans you have reviewed are kept and can be confirmed again.`}
        onClose={() => (clearing ? undefined : setAskingClear(false))}
        actions={
          <>
            <Button
              variant="ghost"
              disabled={clearing}
              onPress={() => setAskingClear(false)}
            >
              Keep it
            </Button>
            <Button
              variant="secondary"
              icon="trash"
              loading={clearing}
              onPress={clearAll}
            >
              Delete everything
            </Button>
          </>
        }
      />
    </Screen>
  );
}
