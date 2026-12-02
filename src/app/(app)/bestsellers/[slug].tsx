/**
 * One whole New York Times best seller list. Tapping a book opens its book page.
 */
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";

import { getBestsellerList, type BestsellerList } from "@/api";
import { movement, RankBadge, useOpenBestseller } from "@/home/Bestsellers";
import { BookCover, Button, Card, IconButton, Screen, Spinner, Text, toneOf, useTheme } from "@/ui";

export default function BestsellerListScreen() {
  const t = useTheme();
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [list, setList] = useState<BestsellerList | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { open, opening, error } = useOpenBestseller();

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      setList(await getBestsellerList(slug));
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Couldn't load the list");
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 }}>
        <IconButton icon="arrow-left" label="Back" size="sm" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow">The New York Times best sellers</Text>
          <Text variant="h1" style={{ fontSize: 30, lineHeight: 34 }}>{list?.name ?? "Best sellers"}</Text>
        </View>
      </View>

      {loadError ? (
        <Card variant="outline">
          <Text color={t.colors.danger}>{loadError}</Text>
          <Button variant="ghost" size="sm" onPress={load} style={{ marginTop: 8 }}>Try again</Button>
        </Card>
      ) : !list ? (
        <Spinner label="Loading the list" style={{ alignSelf: "center", marginTop: 40 }} />
      ) : (
        <View style={{ gap: 10 }}>
          {error ? <Text color={t.colors.danger}>{error}</Text> : null}
          {list.books.map((book) => {
            const key = book.isbn13 ?? book.title;
            return (
              <Pressable
                key={key}
                accessibilityRole="link"
                accessibilityLabel={`Number ${book.rank}, ${book.title} by ${book.author}`}
                disabled={opening !== null}
                onPress={() => open(book)}
              >
                <Card padding={12}>
                  <View style={{ flexDirection: "row", gap: 14 }}>
                    <View>
                      <BookCover title={book.title} author={book.author} src={book.cover_url ?? undefined} tone={toneOf(book.title)} width={72} />
                      <RankBadge rank={book.rank} />
                    </View>
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text variant="h3" numberOfLines={2} style={{ fontSize: 18, lineHeight: 22 }}>{book.title}</Text>
                      <Text variant="bodySm" color="muted" numberOfLines={1}>{book.author}</Text>
                      {book.description ? <Text variant="bodySm" numberOfLines={3} style={{ marginTop: 2 }}>{book.description}</Text> : null}
                      <Text variant="numeral" color="muted" style={{ fontSize: 12, marginTop: 4 }}>{movement(book)}</Text>
                    </View>
                    {opening === key ? <Spinner size="sm" accessibilityLabel="Opening" /> : null}
                  </View>
                </Card>
              </Pressable>
            );
          })}
          <Text variant="bodySm" color="subtle" style={{ fontSize: 11, marginTop: 6 }}>Data provided by The New York Times</Text>
        </View>
      )}
    </Screen>
  );
}
