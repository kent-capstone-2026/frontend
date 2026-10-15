import { Image } from "expo-image";
import { router } from "expo-router";
import { X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Book, saveBook, searchBooks } from "@/api";
import { Serif, T } from "@/components/text";
import { StampButton } from "@/components/ui";
import { colors, fonts } from "@/constants/theme";

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

function BookInfo({ book }: { book: Book }) {
  return (
    <>
      <T size={17} bold>
        {book.book_name}
      </T>
      <T size={14} color={colors.muted}>
        {book.authors.join(", ")}
        {book.first_publish_year && ` (${book.first_publish_year})`}
      </T>
    </>
  );
}

export default function ScanScreen() {
  const [title, setTitle] = useState("");
  const [matches, setMatches] = useState<Book[]>([]);
  const [showList, setShowList] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setTitle("");
    setMatches([]);
    setShowList(false);
  }

  async function search() {
    if (!title.trim()) return;
    setError(null);
    try {
      const found = await searchBooks(title);
      if (found.length === 0) setError("No books found");
      setMatches(found);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function save(book: Book) {
    setError(null);
    try {
      await saveBook(title, book.open_library_key);
      reset();
      router.back();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-paper">
      <View className="flex-row items-center justify-between px-4 py-2">
        <Pressable
          accessibilityLabel="Close"
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full bg-sand"
        >
          <X size={20} color={colors.ink} />
        </Pressable>
      </View>
      <View className="flex-1 items-center justify-center gap-4 p-6">
        <Serif size={32}>Add a book</Serif>
        {matches.length === 0 && (
          <>
            <TextInput
              className="w-full max-w-sm rounded-2xl border border-line bg-card p-4"
              style={{
                fontFamily: fonts.type,
                fontSize: 16,
                color: colors.ink,
              }}
              placeholder="Book title"
              placeholderTextColor={colors.muted}
              value={title}
              onChangeText={setTitle}
              onSubmitEditing={search}
            />
            <StampButton label="Look up" onPress={search} />
          </>
        )}

        {matches.length > 0 && !showList && (
          <View className="items-center gap-3">
            <T size={15}>Is this the book you were looking for?</T>
            {matches[0].cover_url && (
              <Image
                source={matches[0].cover_url}
                style={{ width: 120, height: 180 }}
              />
            )}
            <BookInfo book={matches[0]} />
            <View className="flex-row gap-8">
              <StampButton
                label="Yes"
                active
                onPress={() => save(matches[0])}
              />
              <StampButton label="No" onPress={() => setShowList(true)} />
            </View>
          </View>
        )}

        {showList && (
          <>
            <ScrollView
              className="w-full max-w-sm"
              contentContainerClassName="gap-4"
            >
              {matches.map((book) => (
                <Pressable
                  key={book.open_library_key}
                  className="flex-row items-center gap-3"
                  onPress={() => save(book)}
                >
                  {book.cover_url ? (
                    <Image
                      source={book.cover_url}
                      style={{ width: 40, height: 60 }}
                    />
                  ) : (
                    <View style={{ width: 40, height: 60 }} />
                  )}
                  <View className="flex-1">
                    <BookInfo book={book} />
                  </View>
                </Pressable>
              ))}
            </ScrollView>
            <StampButton label="Search again" onPress={reset} />
          </>
        )}

        {error && <T color={colors.rust}>{error}</T>}
      </View>
    </SafeAreaView>
  );
}
