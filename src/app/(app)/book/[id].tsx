/**
 * One book: cover, author, description, which shelf it's on, and where to get it. Buy links go
 * to retailer searches; Amazon ones carry the affiliate tag the API is configured with.
 *
 * Design: design-system/ui_kits/app/BookScreen.jsx
 */
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, Share, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCachedState } from "@/useCachedState";
import {
  addToLibrary,
  getBookPage,
  rateBook,
  searchBooks,
  saveBook,
  removeFromLibrary,
  setReadingProgress,
  updateLibraryEntry,
  type BookPage,
  type BuyLink,
} from "@/api";
import { Stars } from "@/library/Stars";
import { Markdown } from "@/library/Markdown";
import { useGoBack } from "@/navigation/useGoBack";
import {
  progressFor,
  SHELF_LABEL,
  shelfOf,
  type Shelf,
} from "@/library/shelves";
import { ProgressEditor } from "@/library/ProgressEditor";
import {
  Badge,
  BookCover,
  Button,
  Card,
  Icon,
  IconButton,
  Screen,
  Spinner,
  Tabs,
  Tag,
  Text,
  toneOf,
  useTheme,
  type IconName,
} from "@/ui";

const FORMATS: { value: BuyLink["format"]; label: string; icon: IconName }[] = [
  { value: "paperback", label: "Print", icon: "book-open" },
  { value: "ebook", label: "Ebook", icon: "tablet" },
  { value: "audio", label: "Audio", icon: "headphones" },
];

const RETAILER_ICON: Record<string, IconName> = {
  "Bookshop.org": "store",
  Amazon: "package",
  "Barnes & Noble": "map-pin",
  ThriftBooks: "recycle",
  Kindle: "tablet-smartphone",
  Kobo: "tablet",
  "Libro.fm": "headphones",
  Audible: "headphones",
};

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

export default function BookScreen() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [book, setBook] = useCachedState<BookPage | null>(`/books/works/${encodeURIComponent(id)}`, null);
  const [error, setError] = useState<string | null>(null);
  const [format, setFormat] = useState<BuyLink["format"]>("paperback");
  const [busy, setBusy] = useState(false);
  const sharing = useRef(false);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const [buyY, setBuyY] = useState(0);
  const insets = useSafeAreaInsets();

  const load = useCallback(async () => {
    setError(null);
    try {
      if (id.startsWith("isbn-")) {
        const isbn = id.slice(5);
        const matches = await searchBooks(isbn);
        const match = matches[0];
        if (!match) throw new Error("We couldn’t find this book. Try searching by title or author.");
        await saveBook(isbn, match.open_library_key);
        router.replace({ pathname: "/book/[id]", params: { id: match.open_library_key.split("/").pop()! } });
        return;
      }
      await getBookPage(id);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [id, router]);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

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

  const back = useGoBack();

  if (!book) {
    return (
      <Screen>
        <IconButton icon="arrow-left" label="Back" size="sm" onPress={back} />
        {error ? (
          <Card variant="outline" style={{ marginTop: 20 }}>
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
        ) : (
          <Spinner
            label="Loading the book"
            style={{ alignSelf: "center", marginTop: 60 }}
          />
        )}
      </Screen>
    );
  }

  const entry = book.library_entry;
  const author = book.authors.join(", ");
  const offers = book.buy_links.filter((link) => link.format === format);
  const borrow = book.buy_links.find((link) => link.format === "library");
  const setEntry = (next: BookPage["library_entry"]) =>
    setBook({ ...book, library_entry: next });
  const share = async () => {
    if (sharing.current) return;
    sharing.current = true;
    setShareMessage(null);
    // A best seller Open Library doesn't list yet has no page there; share where to find it.
    const url = book.open_library_key.startsWith("/works/OL") ? `https://openlibrary.org${book.open_library_key}` : book.buy_links[0]?.url ?? "";
    try {
      if (Platform.OS === "web") {
        await navigator.clipboard.writeText(url);
        setShareMessage("Book link copied.");
      } else {
        await Share.share({
          message: `${author ? `${book.book_name} by ${author}` : book.book_name}\n${url}`,
        });
      }
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) {
        setShareMessage(Platform.OS === "web" ? `Could not copy the link. ${url}` : errorMessage(e));
      }
    } finally {
      sharing.current = false;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Screen scrollRef={scrollRef}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <IconButton icon="arrow-left" label="Back" size="sm" onPress={back} />
          <IconButton icon="share-2" label={Platform.OS === "web" ? "Copy book link" : "Share"} size="sm" onPress={share} />
        </View>

        {shareMessage ? (
          <Text accessibilityLiveRegion="polite" align="center" style={{ marginBottom: 12 }}>
            {shareMessage}
          </Text>
        ) : null}
        <View style={{ alignItems: "center", gap: 6 }}>
          <BookCover
            width={150}
            title={book.book_name}
            author={author}
            src={book.cover_url ?? undefined}
            tone={toneOf(book.book_name)}
          />
          <Text
            variant="h1"
            align="center"
            style={{ marginTop: 16, fontSize: 28, lineHeight: 32 }}
          >
            {book.book_name}
          </Text>
          <Text color="muted" align="center">
            {author || "Unknown author"}
          </Text>
          {book.first_publish_year ? (
            <Text
              variant="numeral"
              color="muted"
              style={{ fontSize: 13, marginTop: 2 }}
            >
              First published {book.first_publish_year}
            </Text>
          ) : null}
        </View>

        {entry ? (
          <View
            style={{
              flexDirection: "row",
              gap: 8,
              justifyContent: "center",
              marginTop: 16,
              flexWrap: "wrap",
            }}
          >
            {shelfOf(entry.reading_progress) !== "want" ? (
              <Badge tone="moss" variant="solid" icon="check">
                {SHELF_LABEL[shelfOf(entry.reading_progress)]}
              </Badge>
            ) : null}
            <Badge tone="neutral" icon="library">
              In your library
            </Badge>
          </View>
        ) : null}

        <View style={{ alignItems: "center", gap: 6, marginTop: 18 }}>
          <Stars
            value={book.my_rating ?? 0}
            size={26}
            onChange={(stars) =>
              run(async () => {
                await rateBook(id, stars || null);
                setBook({ ...book, my_rating: stars || null });
              })
            }
          />
          <Text variant="bodySm" color="muted">
            {book.my_rating ? "Your rating" : "Tap a star to rate this book"}
          </Text>
        </View>

        {book.description ? (
          <View style={{ marginTop: 20 }}>
            <Markdown text={book.description} />
          </View>
        ) : null}

        {book.subjects.length > 0 ? (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 6,
              marginTop: 14,
            }}
          >
            {book.subjects.map((subject) => (
              <Tag key={subject}>{subject}</Tag>
            ))}
          </View>
        ) : null}

        {entry ? (
          <Card
            variant="sunken"
            padding={14}
            style={{ marginTop: 22, gap: 10 }}
          >
            <Text variant="label">Your shelf</Text>
            <Tabs
              fullWidth
              items={(["want", "reading", "finished"] as Shelf[]).map((s) => ({
                value: s,
                label: SHELF_LABEL[s],
              }))}
              value={shelfOf(entry.reading_progress)}
              onChange={(s) =>
                run(async () =>
                  setEntry(
                    await updateLibraryEntry(
                      entry.id,
                      progressFor(s as Shelf, entry.reading_progress),
                    ),
                  ),
                )
              }
            />
            {shelfOf(entry.reading_progress) !== "finished" ? (
              <ProgressEditor
                entry={entry}
                busy={busy}
                onSet={(percent) => run(async () => setEntry(await setReadingProgress(entry.id, percent)))}
              />
            ) : null}
            <Button
              variant="ghost"
              size="sm"
              icon="trash"
              disabled={busy}
              onPress={() =>
                run(async () => {
                  await removeFromLibrary(entry.id);
                  setEntry(null);
                })
              }
            >
              Remove from library
            </Button>
          </Card>
        ) : null}
        {error ? (
          <Text color={t.colors.danger} style={{ marginTop: 10 }}>
            {error}
          </Text>
        ) : null}

        <View
          onLayout={(e) => setBuyY(e.nativeEvent.layout.y)}
          style={[
            {
              marginTop: 26,
              gap: 14,
              padding: 16,
              backgroundColor: t.colors.surface.card,
              boxShadow: t.shadows.md,
            },
            t.cornerRadius.leaf,
          ]}
        >
          <Text variant="h2" style={{ fontSize: 22, lineHeight: 26 }}>
            Get this book
          </Text>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {FORMATS.map((f) => {
              const on = f.value === format;
              return (
                <Pressable
                  key={f.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => setFormat(f.value)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    gap: 6,
                    paddingVertical: 10,
                    borderRadius: t.radius.md,
                    borderWidth: t.layout.borderWidth,
                    borderColor: on
                      ? t.palette.bark[900]
                      : t.colors.border.default,
                    backgroundColor: on ? t.palette.paper[50] : "transparent",
                  }}
                >
                  <Icon
                    name={f.icon}
                    size={20}
                    color={on ? t.colors.text.heading : t.colors.text.muted}
                  />
                  <Text
                    style={{
                      fontFamily: t.font("body", "semibold"),
                      fontSize: 12,
                      lineHeight: 14,
                      color: on ? t.colors.text.heading : t.colors.text.muted,
                    }}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={{ gap: 8 }}>
            {offers.map((offer) => (
              <View
                key={offer.retailer}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  padding: 10,
                  paddingLeft: 12,
                  borderRadius: t.radius.md,
                  backgroundColor: offer.indie
                    ? t.palette.moss[50]
                    : t.colors.surface.sunken,
                  boxShadow: offer.indie
                    ? `inset 0 0 0 1.5px ${t.palette.moss[200]}`
                    : undefined,
                }}
              >
                <View
                  style={[
                    {
                      width: 36,
                      height: 36,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: t.colors.surface.card,
                    },
                    t.cornerRadius.leafSm,
                  ]}
                >
                  <Icon
                    name={RETAILER_ICON[offer.retailer] ?? "shopping-bag"}
                    size={18}
                    color={t.palette.bark[800]}
                  />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      flexWrap: "wrap",
                    }}
                  >
                    <Text variant="label">{offer.retailer}</Text>
                    {offer.indie ? (
                      <Badge tone="ochre">Indie pick</Badge>
                    ) : null}
                  </View>
                  <Text
                    variant="bodySm"
                    color="muted"
                    numberOfLines={1}
                    style={{ fontSize: 12 }}
                  >
                    {offer.note}
                  </Text>
                </View>
                <Button
                  size="sm"
                  variant={offer.indie ? "primary" : "outline"}
                  iconRight="external-link"
                  accessibilityLabel={`Find on ${offer.retailer}`}
                  onPress={() => WebBrowser.openBrowserAsync(offer.url)}
                >
                  Find
                </Button>
              </View>
            ))}
          </View>
          <View
            style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}
          >
            <Icon
              name="info"
              size={14}
              color={t.colors.text.muted}
              style={{ marginTop: 2 }}
            />
            <Text
              variant="bodySm"
              color="muted"
              style={{ flex: 1, fontSize: 12 }}
            >
              Bookbinding may earn a small commission when you buy through these
              links, at no extra cost to you. Prices are set by each retailer.
            </Text>
          </View>
        </View>

        {borrow ? (
          <Card
            variant="sunken"
            padding={14}
            onPress={() => WebBrowser.openBrowserAsync(borrow.url)}
            accessibilityLabel="Find it at a library"
            style={{ marginTop: 12 }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <Icon name="landmark" size={20} color={t.palette.bark[700]} />
              <Text variant="bodySm" color="muted" style={{ flex: 1 }}>
                <Text variant="label">Borrow it free</Text> from a library near
                you
              </Text>
              <Icon
                name="chevron-right"
                size={18}
                color={t.palette.bark[300]}
              />
            </View>
          </Card>
        ) : null}
      </Screen>

      {/* Design: the sticky Save / Buy bar at the bottom of BookScreen */}
      <View
        style={{
          flexDirection: "row",
          gap: 10,
          paddingTop: 12,
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom, 12) + 8,
          backgroundColor: t.colors.surface.glass,
          borderTopWidth: 1,
          borderTopColor: t.colors.border.subtle,
        }}
      >
        <Button
          variant="outline"
          icon={entry ? "check" : "bookmark-plus"}
          loading={busy && !entry}
          disabled={!!entry}
          onPress={() =>
            run(async () => setEntry(await addToLibrary(book.open_library_key)))
          }
        >
          {entry ? "Saved" : "Save"}
        </Button>
        <Button
          variant="secondary"
          fullWidth
          icon="shopping-bag"
          onPress={() =>
            scrollRef.current?.scrollTo({ y: buyY, animated: true })
          }
          style={{ flex: 1 }}
        >
          Buy
        </Button>
      </View>
    </View>
  );
}
