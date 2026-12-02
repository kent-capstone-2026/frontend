/**
 * Shared by everything that shows best seller chart books: opening one, the dialog for a book
 * our catalogue doesn't have yet, and how a release date reads.
 */
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { getChartBookWork, type ChartBook } from "@/api";
import { BookCover, Button, Dialog, Text, toneOf } from "@/ui";

function daysSince(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  const then = new Date(year!, month! - 1, day!);
  const now = new Date();
  return Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - then.getTime()) / 86_400_000);
}

/** "Out today", "Out 3 days ago", "October 2026". */
export function releasedText(book: ChartBook): string {
  if (!book.release_date) return "";
  const days = daysSince(book.release_date);
  if (days <= 0) return "Out today";
  if (days === 1) return "Out yesterday";
  if (days <= 14) return `Out ${days} days ago`;
  const [year, month] = book.release_date.split("-").map(Number);
  return new Date(year!, month! - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

/**
 * Opens a chart book's page. Chart books come from Apple, so the server first finds the book
 * in our catalogue; one it can't find (often a book out this week) is handed back as `missing`
 * for `ChartBookDialog` to show.
 */
export function useOpenChartBook() {
  const router = useRouter();
  const [opening, setOpening] = useState<string | null>(null);
  const [missing, setMissing] = useState<{ book: ChartBook; reason: string } | null>(null);

  async function open(book: ChartBook) {
    if (opening) return;
    setOpening(book.id);
    try {
      const { open_library_key } = await getChartBookWork(book.id);
      router.push({ pathname: "/book/[id]", params: { id: open_library_key.split("/").pop()! } });
    } catch (e) {
      setMissing({ book, reason: e instanceof Error ? e.message : "Couldn't open that book" });
    } finally {
      setOpening(null);
    }
  }

  return { open, opening, missing, dismiss: () => setMissing(null) };
}

export type ChartBookOpener = ReturnType<typeof useOpenChartBook>;

/** What we know about a chart book that has no book page yet. */
export function ChartBookDialog({ opener }: { opener: ChartBookOpener }) {
  const book = opener.missing?.book;
  return (
    <Dialog open={!!book} title={book?.title} onClose={opener.dismiss} actions={<Button variant="outline" onPress={opener.dismiss}>Close</Button>}>
      {book ? (
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
            <BookCover title={book.title} author={book.author} src={book.cover_url ?? undefined} tone={toneOf(book.title)} width={64} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="label">{book.author}</Text>
              <Text variant="bodySm" color="muted">{[releasedText(book), book.genre].filter(Boolean).join(" · ")}</Text>
            </View>
          </View>
          {book.summary ? <Text variant="bodySm" style={{ lineHeight: 21 }}>{book.summary}</Text> : null}
          <Text variant="bodySm" color="muted">{opener.missing?.reason}. New books usually arrive within a few days of coming out; until then it can’t go on your shelves.</Text>
        </View>
      ) : null}
    </Dialog>
  );
}
