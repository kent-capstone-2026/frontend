/**
 * Everything on the home screen below the reader's own picks: this week's new releases, the
 * ten best sellers, what's happening today (trivia and the community), one genre's shelf that
 * changes daily, and a tile for every other chart. The charts are Apple Books' (see
 * backend/discover.py); each part hides itself when it has nothing to show.
 */
import { useRouter } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { DISCOVER_PATH, getDiscover, type ChartBook, type ChartShelf, type Discover } from "@/api";
import { useCachedState } from "@/useCachedState";
import { Badge, BookCover, Button, Card, cardForeground, Spinner, Text, toneOf, useBreakpoint, useTheme, type CardVariant } from "@/ui";

import { ChartBookDialog, releasedText, SaveButton, useChartBooks, type ChartBooks } from "./charts";
import { Today } from "./Today";

function SectionHeader({ eyebrow, title, onSeeAll }: { eyebrow: string; title: string; onSeeAll?: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
      <View style={{ flex: 1 }}>
        <Text variant="eyebrow">{eyebrow}</Text>
        <Text variant="h3">{title}</Text>
      </View>
      {onSeeAll ? (
        <Pressable accessibilityRole="link" accessibilityLabel={`See all of ${title}`} onPress={onSeeAll} style={{ minHeight: 28, justifyContent: "flex-end" }}>
          <Text variant="label" color="link">See all</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** A cover that opens its chart book, dimmed with a spinner while the book is being found. */
function ChartCover({ book, width, charts, children }: { book: ChartBook; width: number; charts: ChartBooks; children?: ReactNode }) {
  const busy = charts.opening === book.id;
  return (
    <View>
      <View style={{ opacity: busy ? 0.45 : 1 }}>
        <BookCover title={book.title} author={book.author} src={book.cover_url ?? undefined} tone={toneOf(book.title)} width={width} />
      </View>
      {children}
      {busy ? <Spinner size="sm" style={{ position: "absolute", top: "42%", alignSelf: "center" }} accessibilityLabel="Opening" /> : null}
    </View>
  );
}

// --- New this week: wide cards with the blurb -------------------------------------------------

const FEATURE_VARIANTS: CardVariant[] = ["ochre", "default", "clay"];

function NewReleases({ books, charts }: { books: ChartBook[]; charts: ChartBooks }) {
  const t = useTheme();
  const { width, gutter, isPhone } = useBreakpoint();
  const cardWidth = isPhone ? Math.min(width - gutter * 2 - 28, 340) : 340;
  const gap = 14;
  return (
    <View style={{ marginTop: 36 }}>
      <SectionHeader eyebrow="New this week" title="Fresh off the press" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={cardWidth + gap} decelerationRate="fast" contentContainerStyle={{ gap, paddingBottom: 10, paddingTop: 2 }}>
        {books.map((book, index) => {
          const variant = FEATURE_VARIANTS[index % FEATURE_VARIANTS.length]!;
          const ink = cardForeground(variant, t);
          const soft = variant === "clay" ? t.palette.clay[100] : t.colors.text.muted;
          return (
            <Card key={book.id} variant={variant} padding={16} style={{ width: cardWidth }}>
              {/* The card's top opens the book; the buttons below are its own. */}
              <Pressable accessibilityRole="link" accessibilityLabel={`Open ${book.title} by ${book.author}`} disabled={charts.opening !== null} onPress={() => charts.open(book)} style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", gap: 14 }}>
                  <ChartCover book={book} width={84} charts={charts} />
                  <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                    <Badge tone={variant === "clay" ? "ochre" : "clay"} variant="solid" icon="sparkles" style={{ alignSelf: "flex-start" }}>{releasedText(book)}</Badge>
                    <Text variant="h3" color={ink} numberOfLines={3} style={{ fontSize: 19, lineHeight: 23, marginTop: 4 }}>{book.title}</Text>
                    <Text variant="bodySm" color={soft} numberOfLines={1}>{book.author}</Text>
                  </View>
                </View>
                <Text variant="bodySm" color={ink} numberOfLines={4} style={{ lineHeight: 20, marginTop: 12 }}>{book.summary}</Text>
                <Text variant="numeral" color={soft} numberOfLines={1} style={{ fontSize: 12, marginTop: 10 }}>
                  {`#${book.rank} best seller${book.genre ? ` · ${book.genre}` : ""}`}
                </Text>
              </Pressable>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 14 }}>
                <Button size="sm" variant={variant === "clay" ? "highlight" : "primary"} iconRight="arrow-right" loading={charts.opening === book.id} onPress={() => charts.open(book)} accessibilityLabel={`See ${book.title}`} style={{ flex: 1, paddingHorizontal: 8 }}>See the book</Button>
                <SaveButton book={book} charts={charts} style={{ flex: 1 }} />
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}

// --- The top ten: covers behind big numerals --------------------------------------------------

function TopTen({ books, charts, onSeeAll }: { books: ChartBook[]; charts: ChartBooks; onSeeAll: () => void }) {
  const t = useTheme();
  const cover = 100;
  return (
    <View style={{ marginTop: 36 }}>
      <SectionHeader eyebrow="Selling now" title={`Top ${books.length} this week`} onSeeAll={onSeeAll} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: 8 }}>
        {books.map((book) => {
          // Room for the numeral to the left of the cover; "10" needs more of it.
          const numeral = book.rank >= 10 ? 74 : 44;
          return (
            <View key={book.id} style={{ width: numeral + cover }}>
            <Pressable accessibilityRole="link" accessibilityLabel={`Number ${book.rank}, ${book.title} by ${book.author}`} disabled={charts.opening !== null} onPress={() => charts.open(book)}>
              <View style={{ height: cover * 1.5, justifyContent: "flex-end" }}>
                <Text style={{ fontFamily: t.font("display"), fontSize: 92, lineHeight: 92, letterSpacing: -4, color: t.palette.moss[300], marginBottom: -10 }}>{book.rank}</Text>
                <View style={{ position: "absolute", right: 0, top: 0 }}>
                  <ChartCover book={book} width={cover} charts={charts} />
                </View>
              </View>
              <View style={{ marginLeft: numeral, marginTop: 8, gap: 2 }}>
                {/* Two lines whatever the title, so the buttons below line up across the row. */}
                <Text variant="label" numberOfLines={2} style={{ fontSize: 13, lineHeight: 17, minHeight: 34 }}>{book.title}</Text>
                <Text variant="bodySm" color="muted" numberOfLines={1} style={{ fontSize: 12 }}>{book.author}</Text>
              </View>
            </Pressable>
            <SaveButton book={book} charts={charts} label="Save" style={{ marginLeft: numeral, marginTop: 8 }} />
          </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

// --- Today's shelf: one genre, a different one each day ---------------------------------------

function Shelf({ shelf, charts, onSeeAll }: { shelf: ChartShelf; charts: ChartBooks; onSeeAll: () => void }) {
  const cover = 104;
  return (
    <View style={{ marginTop: 36 }}>
      <SectionHeader eyebrow="Today's shelf" title={shelf.name} onSeeAll={onSeeAll} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 8 }}>
        {shelf.books.map((book) => (
          <Pressable key={book.id} accessibilityRole="link" accessibilityLabel={`${book.title} by ${book.author}`} disabled={charts.opening !== null} onPress={() => charts.open(book)} style={{ width: cover, gap: 6 }}>
            <ChartCover book={book} width={cover} charts={charts}>
              {book.new ? <Badge tone="clay" variant="solid" style={{ position: "absolute", top: 6, left: 6 }}>New</Badge> : null}
            </ChartCover>
            <Text variant="label" numberOfLines={2} style={{ fontSize: 13, lineHeight: 17 }}>{book.title}</Text>
            <Text variant="bodySm" color="muted" numberOfLines={1} style={{ fontSize: 12 }}>{book.author}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// --- Every other chart: a tile with its top three covers fanned out ---------------------------

const FAN = [
  { rotate: "-7deg", top: 8, left: 0 },
  { rotate: "0deg", top: 0, left: 30 },
  { rotate: "7deg", top: 8, left: 60 },
];

function GenreTiles({ shelves, onOpen }: { shelves: ChartShelf[]; onOpen: (slug: string) => void }) {
  const { isPhone } = useBreakpoint();
  const gap = 12;
  // Two tiles to a row on a phone, three otherwise. Empty cells finish the last row, so its
  // tiles stay the width of the others.
  const columns = isPhone ? 2 : 3;
  const cell = { flexBasis: isPhone ? "47%" : "31%", flexGrow: 1 } as const;
  const spare = (columns - (shelves.length % columns)) % columns;
  return (
    <View style={{ marginTop: 36 }}>
      <SectionHeader eyebrow="Browse the charts" title="More best sellers" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap }}>
        {shelves.map((shelf) => (
          <View key={shelf.slug} style={cell}>
            <Card padding={14} onPress={() => onOpen(shelf.slug)} accessibilityLabel={`${shelf.name} best sellers`}>
              <View style={{ height: 92, width: 116, alignSelf: "center" }}>
                {shelf.books.slice(0, 3).map((book, i) => (
                  <View key={book.id} style={{ position: "absolute", top: FAN[i]!.top, left: FAN[i]!.left, zIndex: i === 1 ? 2 : 1, transform: [{ rotate: FAN[i]!.rotate }] }}>
                    <BookCover title={book.title} author={book.author} src={book.cover_url ?? undefined} tone={toneOf(book.title)} width={54} />
                  </View>
                ))}
              </View>
              <Text variant="label" numberOfLines={1} align="center" style={{ marginTop: 12 }}>{shelf.name}</Text>
            </Card>
          </View>
        ))}
        {Array.from({ length: spare }, (_, i) => <View key={i} style={cell} />)}
      </View>
    </View>
  );
}

/** A number that changes once a day, so today's shelf is the same every time home is opened. */
function dayNumber(): number {
  const now = new Date();
  return Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86_400_000);
}

export function HomeFeed() {
  const router = useRouter();
  const [data] = useCachedState<Discover | null>(DISCOVER_PATH, null);
  const [failed, setFailed] = useState(false);
  const charts = useChartBooks();

  useEffect(() => {
    getDiscover().catch(() => setFailed(true));
  }, []);

  const openList = (slug: string) => router.push({ pathname: "/discover/[slug]", params: { slug } });
  const todays = data?.genres.length ? data.genres[dayNumber() % data.genres.length]! : null;

  return (
    <View>
      {data ? (
        <>
          {data.new_releases.length ? <NewReleases books={data.new_releases} charts={charts} /> : null}
          {data.top.length ? <TopTen books={data.top} charts={charts} onSeeAll={() => openList("top")} /> : null}
        </>
      ) : failed ? null : (
        <Spinner size="sm" style={{ alignSelf: "center", marginTop: 36 }} accessibilityLabel="Loading best sellers" />
      )}

      <Today />

      {data ? (
        <>
          {todays ? <Shelf shelf={todays} charts={charts} onSeeAll={() => openList(todays.slug)} /> : null}
          {data.genres.length > 1 ? <GenreTiles shelves={data.genres.filter((shelf) => shelf !== todays)} onOpen={openList} /> : null}
          <Text variant="bodySm" color="subtle" style={{ fontSize: 11, marginTop: 18 }}>{data.attribution}</Text>
        </>
      ) : null}

      <ChartBookDialog charts={charts} />
    </View>
  );
}
