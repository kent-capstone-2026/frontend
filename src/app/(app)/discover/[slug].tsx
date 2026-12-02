/**
 * One whole home screen book list (Trending, Fantasy, …). Tapping a book opens its book page.
 */
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

import { getDiscoverList, type DiscoverList } from "@/api";
import { subtitle } from "@/home/Discover";
import { BookLink } from "@/library/BookLink";
import { workId } from "@/library/shelves";
import { BookCover, Button, Card, IconButton, Screen, Spinner, Text, toneOf, useTheme } from "@/ui";

export default function DiscoverListScreen() {
  const t = useTheme();
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [list, setList] = useState<DiscoverList | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setList(await getDiscoverList(slug));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load the list");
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
          <Text variant="eyebrow">Discover</Text>
          <Text variant="h1" style={{ fontSize: 30, lineHeight: 34 }}>{list?.name ?? "Books"}</Text>
        </View>
      </View>

      {error ? (
        <Card variant="outline">
          <Text color={t.colors.danger}>{error}</Text>
          <Button variant="ghost" size="sm" onPress={load} style={{ marginTop: 8 }}>Try again</Button>
        </Card>
      ) : !list ? (
        <Spinner label="Loading the list" style={{ alignSelf: "center", marginTop: 40 }} />
      ) : (
        <View style={{ gap: 10 }}>
          {list.books.map((book) => (
            <BookLink key={book.open_library_key} workId={workId(book) ?? undefined} title={book.title}>
              <Card padding={12}>
                <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
                  <Text variant="numeral" color="muted" style={{ width: 26, fontSize: 15 }}>{book.rank}</Text>
                  <BookCover title={book.title} author={book.authors[0]} src={book.cover_url ?? undefined} tone={toneOf(book.title)} width={56} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text variant="h3" numberOfLines={2} style={{ fontSize: 17, lineHeight: 21 }}>{book.title}</Text>
                    <Text variant="bodySm" color="muted" numberOfLines={1}>
                      {book.authors.join(", ") || "Unknown author"}
                      {book.first_publish_year ? ` · ${book.first_publish_year}` : ""}
                    </Text>
                  </View>
                </View>
              </Card>
            </BookLink>
          ))}
          <Text variant="bodySm" color="subtle" style={{ fontSize: 11, marginTop: 6 }}>{list.attribution}</Text>
        </View>
      )}
    </Screen>
  );
}
