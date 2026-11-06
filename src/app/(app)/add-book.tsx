/**
 * Add books by hand: search Open Library and add a result, or type in a book it doesn't have.
 */
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { addCustomBook, addToLibrary, searchBooks, type Book } from "@/api";
import { BookCover, Button, Card, IconButton, Input, Screen, Spinner, Text, toneOf, useTheme } from "@/ui";

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

export default function AddBookScreen() {
  const t = useTheme();
  const router = useRouter();

  const [title, setTitle] = useState("");
  // The search the results came from; the API only adds books that search returned.
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Book[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const [customTitle, setCustomTitle] = useState("");
  const [customAuthor, setCustomAuthor] = useState("");
  const [savingCustom, setSavingCustom] = useState(false);
  const [customDone, setCustomDone] = useState<string | null>(null);

  async function search() {
    const q = title.trim();
    if (!q) return;
    setSearching(true);
    setError(null);
    try {
      setResults(await searchBooks(q));
      setQuery(q);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSearching(false);
    }
  }

  async function add(book: Book) {
    setAdding(book.open_library_key);
    setError(null);
    try {
      await addToLibrary(book.open_library_key, { query });
      setAdded((prev) => new Set(prev).add(book.open_library_key));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setAdding(null);
    }
  }

  async function addCustom() {
    setSavingCustom(true);
    setError(null);
    try {
      const book = await addCustomBook(customTitle.trim(), customAuthor.trim());
      setCustomDone(book.book_name);
      setCustomTitle("");
      setCustomAuthor("");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSavingCustom(false);
    }
  }

  return (
    <Screen keyboard>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <IconButton icon="arrow-left" label="Back to library" onPress={() => router.back()} />
        <View>
          <Text variant="eyebrow">Your library</Text>
          <Text variant="h1">Add a book</Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Input
          accessibilityLabel="Search by title"
          icon="search"
          placeholder="Search by title, e.g. The Overstory"
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={search}
          returnKeyType="search"
          style={{ flex: 1 }}
        />
        <Button onPress={search} loading={searching} disabled={!title.trim()}>
          Search
        </Button>
      </View>

      {error ? (
        <Text color={t.colors.danger} style={{ marginTop: 12 }}>
          {error}
        </Text>
      ) : null}

      {searching && results === null ? <Spinner label="Searching Open Library" style={{ alignSelf: "center", marginTop: 32 }} /> : null}

      {results !== null ? (
        <View style={{ gap: 10, marginTop: 20 }}>
          {results.length === 0 ? (
            <Text color="muted">No books found for “{query}”. Try another spelling, or type it in below.</Text>
          ) : (
            results.map((book) => {
              const isAdded = added.has(book.open_library_key);
              return (
                <Card key={book.open_library_key} padding={12}>
                  <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
                    <BookCover size="xs" title={book.book_name} author={book.authors[0]} src={book.cover_url ?? undefined} tone={toneOf(book.book_name)} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text variant="h3" numberOfLines={2}>
                        {book.book_name}
                      </Text>
                      <Text variant="bodySm" color="muted" numberOfLines={1}>
                        {book.authors.join(", ") || "Unknown author"}
                        {book.first_publish_year ? ` · ${book.first_publish_year}` : ""}
                      </Text>
                    </View>
                    <Button
                      size="sm"
                      variant={isAdded ? "outline" : "primary"}
                      icon={isAdded ? "check" : "plus"}
                      loading={adding === book.open_library_key}
                      disabled={isAdded || (adding !== null && adding !== book.open_library_key)}
                      onPress={() => add(book)}
                    >
                      {isAdded ? "Added" : "Add"}
                    </Button>
                  </View>
                </Card>
              );
            })
          )}
        </View>
      ) : null}

      <Card variant="sunken" style={{ marginTop: 28, gap: 12 }}>
        <View style={{ gap: 2 }}>
          <Text variant="label">Can't find it?</Text>
          <Text variant="bodySm" color="muted">
            Type it in and it goes straight onto your shelf.
          </Text>
        </View>
        <Input label="Title" value={customTitle} onChangeText={setCustomTitle} />
        <Input label="Author" value={customAuthor} onChangeText={setCustomAuthor} onSubmitEditing={addCustom} />
        <Button icon="plus" onPress={addCustom} loading={savingCustom} disabled={!customTitle.trim() || !customAuthor.trim()}>
          Add to library
        </Button>
        {customDone ? <Text variant="bodySm" color="link">Added “{customDone}” to your library.</Text> : null}
      </Card>

      <Button variant="ghost" icon="library" onPress={() => router.back()} style={{ alignSelf: "center", marginTop: 24 }}>
        Done
      </Button>
    </Screen>
  );
}
