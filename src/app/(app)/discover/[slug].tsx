/**
 * One whole best seller chart (the top chart, or a genre's). Tapping a book opens its book page.
 */
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

import { getChartList, type ChartList } from "@/api";
import { ChartBookDialog, releasedText, useChartBooks } from "@/home/charts";
import { Badge, BookCover, Button, Card, Icon, IconButton, Screen, Spinner, Text, toneOf, useTheme } from "@/ui";

export default function ChartListScreen() {
  const t = useTheme();
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [list, setList] = useState<ChartList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const charts = useChartBooks();

  const load = useCallback(async () => {
    setError(null);
    try {
      setList(await getChartList(slug));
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
          <Text variant="eyebrow">Selling now</Text>
          <Text variant="h1" style={{ fontSize: 30, lineHeight: 34 }}>{list?.name ?? "Best sellers"}</Text>
        </View>
      </View>

      {error ? (
        <Card variant="outline">
          <Text color={t.colors.danger}>{error}</Text>
          <Button variant="ghost" size="sm" onPress={load} style={{ marginTop: 8 }}>Try again</Button>
        </Card>
      ) : !list ? (
        <Spinner label="Loading the chart" style={{ alignSelf: "center", marginTop: 40 }} />
      ) : (
        <View style={{ gap: 10 }}>
          {list.books.map((book) => (
            <Card key={book.id} padding={12} onPress={() => charts.open(book)} accessibilityLabel={`Number ${book.rank}, ${book.title} by ${book.author}`} style={{ opacity: charts.opening && charts.opening !== book.id ? 0.6 : 1 }}>
              <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
                <Text variant="numeral" color="muted" style={{ width: 26, fontSize: 15 }}>{book.rank}</Text>
                <BookCover title={book.title} author={book.author} src={book.cover_url ?? undefined} tone={toneOf(book.title)} width={60} />
                <View style={{ flex: 1, gap: 3 }}>
                  {book.new ? <Badge tone="clay" variant="solid" style={{ alignSelf: "flex-start" }}>New</Badge> : null}
                  <Text variant="h3" numberOfLines={2} style={{ fontSize: 17, lineHeight: 21 }}>{book.title}</Text>
                  <Text variant="bodySm" color="muted" numberOfLines={1}>{book.author}</Text>
                  <Text variant="bodySm" color="subtle" numberOfLines={1} style={{ fontSize: 12 }}>{[releasedText(book), book.genre].filter(Boolean).join(" · ")}</Text>
                </View>
                {charts.opening === book.id ? <Spinner size="sm" accessibilityLabel="Opening" /> : <Icon name="chevron-right" size={18} color={t.palette.bark[400]} />}
              </View>
            </Card>
          ))}
          <Text variant="bodySm" color="subtle" style={{ fontSize: 11, marginTop: 6 }}>{list.attribution}</Text>
        </View>
      )}
      <ChartBookDialog charts={charts} />
    </Screen>
  );
}
