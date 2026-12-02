/**
 * Book lists on the home screen, from Open Library: a chip per list (Trending, Fantasy, …), then
 * that list's top books. Each list loads when its chip is first chosen. Tapping a book opens its
 * book page. The section hides itself if the lists can't be loaded, so home never shows a
 * broken block.
 */
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { DISCOVER_PATH, discoverListPath, getDiscoverList, HOME_LIST_SIZE, listDiscover, type Discover as DiscoverData, type DiscoverList } from "@/api";
import { BookLink } from "@/library/BookLink";
import { workId } from "@/library/shelves";
import { useCachedState } from "@/useCachedState";
import { BookCover, Button, Spinner, Tag, Text, toneOf, useTheme } from "@/ui";

const COVER_WIDTH = 104;

/** The line under a book: its rank on Trending, else its author. */
export function subtitle(list: { slug: string }, book: DiscoverList["books"][number]): string {
  const author = book.authors[0] ?? "";
  return list.slug === "trending" ? `#${book.rank}${author ? ` · ${author}` : ""}` : author;
}

function Books({ slug }: { slug: string }) {
  const t = useTheme();
  const [list] = useCachedState<DiscoverList | null>(discoverListPath(slug, HOME_LIST_SIZE), null);
  const [error, setError] = useState(false);

  const load = () => {
    setError(false);
    getDiscoverList(slug, HOME_LIST_SIZE).catch(() => setError(true));
  };
  useEffect(load, [slug]);

  if (!list) {
    if (!error) return <Spinner size="sm" style={{ alignSelf: "center", marginVertical: 40 }} accessibilityLabel="Loading books" />;
    return (
      <View style={{ alignItems: "flex-start", gap: 8, paddingVertical: 12 }}>
        <Text variant="bodySm" color={t.colors.danger}>Couldn't load this list.</Text>
        <Button size="sm" variant="ghost" onPress={load}>Try again</Button>
      </View>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 8 }}>
      {list.books.map((book) => (
        <View key={book.open_library_key} style={{ width: COVER_WIDTH, gap: 6 }}>
          <BookLink workId={workId(book) ?? undefined} title={book.title}>
            <BookCover title={book.title} author={book.authors[0]} src={book.cover_url ?? undefined} tone={toneOf(book.title)} width={COVER_WIDTH} />
          </BookLink>
          <Text variant="label" numberOfLines={2} style={{ fontSize: 13, lineHeight: 17 }}>{book.title}</Text>
          <Text variant="bodySm" color="muted" numberOfLines={1} style={{ fontSize: 12 }}>{subtitle(list, book)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

export function Discover() {
  const router = useRouter();
  const [data] = useCachedState<DiscoverData | null>(DISCOVER_PATH, null);
  const [failed, setFailed] = useState(false);
  const [slug, setSlug] = useState("trending");

  useEffect(() => {
    listDiscover().catch(() => setFailed(true));
  }, []);

  if (failed || !data || data.lists.length === 0) return null;

  return (
    <View style={{ marginTop: 32 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow">Discover</Text>
          <Text variant="h3">Popular right now</Text>
        </View>
        <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: "/discover/[slug]", params: { slug } })}>
          <Text variant="label" color="link">See all</Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
        {data.lists.map((l) => (
          <Tag key={l.slug} selected={l.slug === slug} onPress={() => setSlug(l.slug)}>
            {l.name}
          </Tag>
        ))}
      </ScrollView>

      <Books key={slug} slug={slug} />

      <Text variant="bodySm" color="subtle" style={{ fontSize: 11, marginTop: 4 }}>{data.attribution}</Text>
    </View>
  );
}
