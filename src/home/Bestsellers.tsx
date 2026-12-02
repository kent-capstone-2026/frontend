/**
 * New York Times best sellers on the home screen: a chip per list, then that list's top books.
 * Tapping a book finds it on Open Library and opens its book page. The section hides itself when
 * the server has no NYT key or the lists can't be loaded, so home never shows a broken block.
 */
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { BESTSELLERS_PATH, listBestsellers, openBestseller, type Bestseller, type Bestsellers as BestsellersData } from "@/api";
import { useCachedState } from "@/useCachedState";
import { BookCover, Spinner, Tag, Text, toneOf, useTheme } from "@/ui";

const COVER_WIDTH = 104;

/** "New this week", "Up from 4", "12 weeks on the list" ("12 weeks" when `short`). */
export function movement(book: Bestseller, short = false): string {
  if (!book.rank_last_week && book.weeks_on_list <= 1) return "New this week";
  if (book.rank_last_week && book.rank_last_week > book.rank) return `Up from ${book.rank_last_week}`;
  const weeks = book.weeks_on_list === 1 ? "1 week" : `${book.weeks_on_list} weeks`;
  return short ? weeks : `${weeks} on the list`;
}

export function RankBadge({ rank }: { rank: number }) {
  const t = useTheme();
  return (
    <View
      style={[
        { position: "absolute", top: 6, left: 6, minWidth: 28, height: 24, paddingHorizontal: 6, alignItems: "center", justifyContent: "center", backgroundColor: t.palette.bark[900] },
        t.cornerRadius.leafSm,
      ]}
    >
      <Text style={{ fontFamily: t.font("mono", "semibold"), fontSize: 12, lineHeight: 14, color: t.palette.paper[50] }}>#{rank}</Text>
    </View>
  );
}

/** Opens a best seller's book page. Shared with the full-list screen. */
export function useOpenBestseller() {
  const router = useRouter();
  const [opening, setOpening] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function open(book: Bestseller) {
    if (opening) return;
    setOpening(book.isbn13 ?? book.title);
    setError(null);
    try {
      const { open_library_key } = await openBestseller(book);
      router.push({ pathname: "/book/[id]", params: { id: open_library_key.split("/").pop()! } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't open that book");
    } finally {
      setOpening(null);
    }
  }

  return { open, opening, error };
}

export function Bestsellers() {
  const t = useTheme();
  const router = useRouter();
  const [data] = useCachedState<BestsellersData | null>(BESTSELLERS_PATH, null);
  const [failed, setFailed] = useState(false);
  const [slug, setSlug] = useState<string | null>(null);
  const { open, opening, error } = useOpenBestseller();

  useEffect(() => {
    listBestsellers().catch(() => setFailed(true));
  }, []);

  if (!data || data.lists.length === 0) return failed || data ? null : <Spinner size="sm" style={{ alignSelf: "center", marginTop: 28 }} accessibilityLabel="Loading best sellers" />;

  const list = data.lists.find((l) => l.slug === slug) ?? data.lists[0]!;

  return (
    <View style={{ marginTop: 32 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow">The New York Times</Text>
          <Text variant="h3">Best sellers this week</Text>
        </View>
        <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: "/bestsellers/[slug]", params: { slug: list.slug } })}>
          <Text variant="label" color="link">See all</Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
        {data.lists.map((l) => (
          <Tag key={l.slug} selected={l.slug === list.slug} onPress={() => setSlug(l.slug)}>
            {l.name}
          </Tag>
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 8 }}>
        {list.books.map((book) => {
          const key = book.isbn13 ?? book.title;
          return (
            <Pressable
              key={`${list.slug}-${key}`}
              accessibilityRole="link"
              accessibilityLabel={`Number ${book.rank}, ${book.title} by ${book.author}`}
              disabled={opening !== null}
              onPress={() => open(book)}
              style={{ width: COVER_WIDTH, gap: 6, opacity: opening && opening !== key ? 0.5 : 1 }}
            >
              <View>
                <BookCover title={book.title} author={book.author} src={book.cover_url ?? undefined} tone={toneOf(book.title)} width={COVER_WIDTH} />
                {opening === key ? <Spinner size="sm" style={{ position: "absolute", top: "40%", alignSelf: "center" }} accessibilityLabel="Opening" /> : null}
              </View>
              <Text variant="label" numberOfLines={2} style={{ fontSize: 13, lineHeight: 17 }}>{book.title}</Text>
              <Text variant="bodySm" color="muted" numberOfLines={1} style={{ fontSize: 12 }}>{`#${book.rank} · ${movement(book, true)}`}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {error ? <Text variant="bodySm" color={t.colors.danger}>{error}</Text> : null}
      <Text variant="bodySm" color="subtle" style={{ fontSize: 11, marginTop: 4 }}>{data.attribution}</Text>
    </View>
  );
}
