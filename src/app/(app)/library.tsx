/**
 * The user's shelf: the book they're reading, then every book on a shelf tab (reading, want to
 * read, finished, digital), newest first. Tapping a book opens its book page.
 *
 * Design: design-system/ui_kits/app/LibraryScreen.jsx
 */
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import {
  clearLibrary,
  listLibrary,
  listScans,
  removeFromLibrary,
  updateLibraryEntry,
  type LibraryItem,
  type ScanSummary,
} from "@/api";
import { useCachedState } from "@/useCachedState";
import { useAuth } from "@/auth/AuthContext";
import {
  percentRead,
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
  Screen,
  Spinner,
  Tabs,
  Text,
  toneOf,
  useTheme,
} from "@/ui";

type Tab = "all" | Shelf | "digital";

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
  const percent = percentRead(book.reading_progress);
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
              {PROGRESS_LABEL[book.reading_progress]} · {percent}%
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

/** Books typed in by hand have no book page, so their shelf is changed here. */
function CustomBookDialog({
  book,
  onClose,
  onChanged,
  onRemoved,
}: {
  book: LibraryItem | null;
  onClose: () => void;
  onChanged: (book: LibraryItem) => void;
  onRemoved: (id: number) => void;
}) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!book) return null;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open
      title={book.book_name}
      description={book.authors.join(", ") || undefined}
      onClose={() => (busy ? undefined : onClose())}
      actions={
        <>
          <Button
            variant="ghost"
            icon="trash"
            disabled={busy}
            onPress={() =>
              run(async () => {
                await removeFromLibrary(book.id);
                onRemoved(book.id);
                onClose();
              })
            }
          >
            Remove
          </Button>
          <Button variant="outline" disabled={busy} onPress={onClose}>
            Done
          </Button>
        </>
      }
    >
      <Tabs
        fullWidth
        items={(["want", "reading", "finished"] as Shelf[]).map((s) => ({
          value: s,
          // "Want to read" doesn't fit three across in a dialog.
          label: s === "want" ? "To read" : SHELF_LABEL[s],
        }))}
        value={shelfOf(book.reading_progress)}
        onChange={(s) =>
          run(async () =>
            onChanged(
              await updateLibraryEntry(
                book.id,
                progressFor(s as Shelf, book.reading_progress),
              ),
            ),
          )
        }
      />
      {error ? <Text color={t.colors.danger}>{error}</Text> : null}
    </Dialog>
  );
}

export default function LibraryScreen() {
  const t = useTheme();
  const router = useRouter();
  const { signOut } = useAuth();
  const [items, setItems] = useCachedState<LibraryItem[] | null>("/library", null);
  const [openScans, setOpenScans] = useState<ScanSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("all");
  const [gridWidth, setGridWidth] = useState(0);
  const [editing, setEditing] = useState<LibraryItem | null>(null);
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
    const id = workId(book);
    if (id) router.push(`/book/${id}`);
    else setEditing(book);
  }

  const current = items?.find((b) => shelfOf(b.reading_progress) === "reading");
  const count = (s: Tab) =>
    (items ?? []).filter((b) =>
      s === "digital" ? b.digital : shelfOf(b.reading_progress) === s,
    ).length;
  const shown = (items ?? []).filter(
    (b) =>
      tab === "all" ||
      (tab === "digital" ? b.digital : shelfOf(b.reading_progress) === tab),
  );
  const tabs = [
    { value: "all", label: "All" },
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
            <CurrentlyReading book={current} onPress={() => open(current)} />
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
              onChange={(v) => setTab(v as Tab)}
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
                <Pressable
                  key={book.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${book.book_name}`}
                  onPress={() => open(book)}
                  style={{ width: coverWidth, gap: 8 }}
                >
                  <BookCover
                    width={coverWidth}
                    title={book.book_name}
                    author={book.authors[0]}
                    src={book.cover_url ?? undefined}
                    tone={book.custom ? "paper" : toneOf(book.book_name)}
                  />
                  <Text
                    variant="label"
                    numberOfLines={2}
                    style={{ fontSize: 13, lineHeight: 16 }}
                  >
                    {book.book_name}
                  </Text>
                </Pressable>
              ))}
          </View>
          {shown.length === 0 ? (
            <Text color="muted" style={{ marginTop: 8 }}>
              Nothing on this shelf yet.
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

      <CustomBookDialog
        book={editing}
        onClose={() => setEditing(null)}
        onChanged={(book) => {
          setEditing(book);
          setItems(
            (all) => all?.map((b) => (b.id === book.id ? book : b)) ?? null,
          );
        }}
        onRemoved={(id) =>
          setItems((all) => all?.filter((b) => b.id !== id) ?? null)
        }
      />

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
