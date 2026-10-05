import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { Book, saveBook, searchBooks } from "@/api";

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

function BookInfo({ book }: { book: Book }) {
  return (
    <>
      <Text className="text-xl font-bold text-black dark:text-white">
        {book.book_name}
      </Text>
      <Text className="text-black dark:text-white">
        {book.authors.join(", ")}
        {book.first_publish_year && ` (${book.first_publish_year})`}
      </Text>
    </>
  );
}

export default function HomeScreen() {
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
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <View className="flex-1 items-center justify-center gap-4 bg-white p-6 dark:bg-black">
      {matches.length === 0 && (
        <>
          <TextInput
            className="w-full max-w-sm rounded border border-gray-400 p-3 text-black dark:text-white"
            placeholder="Book title"
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={search}
          />
          <Pressable onPress={search}>
            <Text className="text-blue-500">Look up</Text>
          </Pressable>
        </>
      )}

      {matches.length > 0 && !showList && (
        <View className="items-center gap-3">
          <Text className="text-black dark:text-white">
            Is this the book you were looking for?
          </Text>
          {matches[0].cover_url && (
            <Image
              source={matches[0].cover_url}
              style={{ width: 120, height: 180 }}
            />
          )}
          <BookInfo book={matches[0]} />
          <View className="flex-row gap-8">
            <Pressable onPress={() => save(matches[0])}>
              <Text className="text-blue-500">Yes</Text>
            </Pressable>
            <Pressable onPress={() => setShowList(true)}>
              <Text className="text-blue-500">No</Text>
            </Pressable>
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
          <Pressable onPress={reset}>
            <Text className="text-blue-500">Search again</Text>
          </Pressable>
        </>
      )}

      {error && <Text className="text-red-500">{error}</Text>}
    </View>
  );
}
