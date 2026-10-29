/**
 * The user's shelf, and the way in to scanning: every book they have confirmed from a scan
 * (or added by hand), newest first.
 */
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";

import { clearLibrary, listLibrary, listScans, removeFromLibrary, type LibraryItem, type ScanSummary } from "@/api";
import { useAuth } from "@/auth/AuthContext";
import { Badge, BookCover, Button, Card, Dialog, IconButton, Screen, Spinner, Text, useTheme } from "@/ui";

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

export default function LibraryScreen() {
  const t = useTheme();
  const router = useRouter();
  const { signOut } = useAuth();
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [openScans, setOpenScans] = useState<ScanSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [askingClear, setAskingClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [removing, setRemoving] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [library, scans] = await Promise.all([listLibrary(), listScans()]);
      setItems(library);
      // Scans still running or waiting for review, so the user can pick them back up.
      setOpenScans(scans.filter((s) => s.status === "queued" || s.status === "processing" || (s.status === "ready" && !s.confirmed_at)));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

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

  async function remove(id: number) {
    setRemoving(id);
    try {
      await removeFromLibrary(id);
      setItems((all) => all?.filter((b) => b.id !== id) ?? null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRemoving(null);
    }
  }

  // Reload whenever the screen comes back into view (after a scan is confirmed, for example).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <View>
          <Text variant="eyebrow">Bettereads</Text>
          <Text variant="h1">Your library</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", maxWidth: "100%" }}>
          <Button icon="plus" onPress={() => router.push("/add-book")}>
            Add a book
          </Button>
          <Button variant="outline" icon="camera" onPress={() => router.push("/scan")}>
            Scan a shelf
          </Button>
          <Button variant="outline" icon="headphones" onPress={() => router.push("/audible")}>
            Audible
          </Button>
        </View>
      </View>

      {openScans.length > 0 ? (
        <Card variant="ochre" shape="leaf" style={{ marginBottom: 16 }}>
          <Text variant="label">{openScans.length === 1 ? "A scan is waiting for you" : `${openScans.length} scans are waiting for you`}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {openScans.map((scan) => (
              <Button key={scan.id} size="sm" variant="outline" icon={scan.status === "ready" ? "list-checks" : "loader"} onPress={() => router.push(`/scan/${scan.id}`)}>
                {scan.status === "ready" ? `Review ${scan.item_count} books` : "Still reading…"}
              </Button>
            ))}
          </View>
        </Card>
      ) : null}

      {error ? (
        <Card variant="outline" style={{ marginBottom: 16 }}>
          <Text color="danger">{error}</Text>
          <Button variant="ghost" size="sm" onPress={load} style={{ marginTop: 8 }}>
            Try again
          </Button>
        </Card>
      ) : null}

      {items === null ? (
        <Spinner label="Loading your library" style={{ alignSelf: "center", marginTop: 40 }} />
      ) : items.length === 0 ? (
        <Card variant="brand" shape="leaf">
          <Text variant="eyebrow" color="onBrand">
            Empty shelf
          </Text>
          <Text variant="h2" color="onBrand">
            Point your camera at a bookshelf
          </Text>
          <Text color="onBrand" style={{ marginTop: 8, marginBottom: 16 }}>
            Take a photo of the spines and we will read the titles, look each one up, and let you check the list before anything is added.
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <Button variant="highlight" icon="camera" onPress={() => router.push("/scan")}>
              Scan your first shelf
            </Button>
            <Button variant="outline" icon="plus" onPress={() => router.push("/add-book")}>
              Add one by hand
            </Button>
          </View>
        </Card>
      ) : (
        <View style={{ gap: 10 }}>
          <Text variant="label" color="muted">
            {items.length} {items.length === 1 ? "book" : "books"}
          </Text>
          {items.map((book) => (
            <Card key={book.id} padding={12}>
              <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
                <BookCover size="xs" title={book.book_name} author={book.authors[0]} src={book.cover_url ?? undefined} tone={book.custom ? "paper" : "moss"} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="h3" numberOfLines={2}>
                    {book.book_name}
                  </Text>
                  <Text variant="bodySm" color="muted" numberOfLines={1}>
                    {book.authors.join(", ") || "Unknown author"}
                    {book.first_publish_year ? ` · ${book.first_publish_year}` : ""}
                  </Text>
                  {book.custom ? (
                    <Badge tone="neutral" style={{ marginTop: 4 }}>
                      Added by hand
                    </Badge>
                  ) : null}
                </View>
                <IconButton
                  icon="trash"
                  label={`Remove ${book.book_name}`}
                  variant="ghost"
                  size="sm"
                  disabled={removing === book.id}
                  onPress={() => remove(book.id)}
                />
              </View>
            </Card>
          ))}
        </View>
      )}

      <View style={{ marginTop: 32, alignItems: "center", gap: 8 }}>
        {items && items.length > 0 ? (
          <Button variant="ghost" size="sm" icon="trash" onPress={() => setAskingClear(true)}>
            Delete library
          </Button>
        ) : null}
        <Button variant="ghost" size="sm" onPress={() => router.push("/ui-kit")}>
          UI kit
        </Button>
        <Button variant="ghost" size="sm" icon="log-out" onPress={signOut}>
          Sign out
        </Button>
        <Text variant="bodySm" color="subtle" style={{ color: t.colors.text.subtle }}>
          Covers from Open Library
        </Text>
      </View>

      <Dialog
        open={askingClear}
        title="Delete your whole library?"
        description={`All ${items?.length ?? 0} books come off your shelf. Scans you have reviewed are kept and can be confirmed again.`}
        onClose={() => (clearing ? undefined : setAskingClear(false))}
        actions={
          <>
            <Button variant="ghost" disabled={clearing} onPress={() => setAskingClear(false)}>
              Keep it
            </Button>
            <Button variant="secondary" icon="trash" loading={clearing} onPress={clearAll}>
              Delete everything
            </Button>
          </>
        }
      />
    </Screen>
  );
}
