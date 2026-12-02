/**
 * Shared by everything that shows best seller chart books: opening one, saving one to the
 * want-to-read shelf, and how a release date reads.
 */
import { useRouter } from "expo-router";
import { useState } from "react";
import type { StyleProp, ViewStyle } from "react-native";

import { addToLibrary, getChartBookWork, type ChartBook } from "@/api";
import { Button, Dialog, type ButtonVariant } from "@/ui";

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
 * What can be done with a chart book: open its book page, or put it on the want-to-read shelf.
 * Chart books come from Apple, so either one first asks the server for the book's place in our
 * catalogue (it imports the book if need be). If that fails, `failed` says so for
 * `ChartBookDialog` to show.
 */
export function useChartBooks() {
  const router = useRouter();
  const [opening, setOpening] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [failed, setFailed] = useState<{ book: ChartBook; reason: string } | null>(null);

  async function open(book: ChartBook) {
    if (opening) return;
    setOpening(book.id);
    try {
      const { open_library_key } = await getChartBookWork(book.id);
      router.push({ pathname: "/book/[id]", params: { id: open_library_key.split("/").pop()! } });
    } catch (e) {
      setFailed({ book, reason: e instanceof Error ? e.message : "Couldn't open that book" });
    } finally {
      setOpening(null);
    }
  }

  async function save(book: ChartBook) {
    if (saving || saved.includes(book.id)) return;
    setSaving(book.id);
    try {
      const { open_library_key } = await getChartBookWork(book.id);
      // A book already on a shelf stays where it is.
      await addToLibrary(open_library_key, { readingProgress: "not_started" });
      setSaved((ids) => [...ids, book.id]);
    } catch (e) {
      setFailed({ book, reason: e instanceof Error ? e.message : "Couldn't save that book" });
    } finally {
      setSaving(null);
    }
  }

  return { open, opening, save, saving, saved, failed, dismiss: () => setFailed(null) };
}

export type ChartBooks = ReturnType<typeof useChartBooks>;

/** "Want to read" for a chart book; it turns into "On your list" once saved. */
export function SaveButton({ book, charts, variant = "outline", label = "Want to read", style }: { book: ChartBook; charts: ChartBooks; variant?: ButtonVariant; label?: string; style?: StyleProp<ViewStyle> }) {
  if (charts.saved.includes(book.id)) {
    return <Button size="sm" variant="ghost" icon="check" disabled accessibilityLabel={`${book.title} is on your list`} style={[{ paddingHorizontal: 8 }, style]}>On your list</Button>;
  }
  return (
    <Button size="sm" variant={variant} icon="bookmark-plus" loading={charts.saving === book.id} onPress={() => charts.save(book)} accessibilityLabel={`Want to read ${book.title}`} style={[{ paddingHorizontal: 8 }, style]}>
      {label}
    </Button>
  );
}

/** Shown when a chart book couldn't be opened or saved: the server or the connection failed. */
export function ChartBookDialog({ charts }: { charts: ChartBooks }) {
  const book = charts.failed?.book;
  return (
    <Dialog
      open={!!book}
      title="That didn't work"
      description={book ? `${charts.failed?.reason}. ${book.title} is still on the chart, so try again in a moment.` : undefined}
      onClose={charts.dismiss}
      actions={<Button variant="outline" onPress={charts.dismiss}>Close</Button>}
    />
  );
}
