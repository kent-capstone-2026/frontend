import { Bell, Search } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CurrentlyReading } from "@/components/currently-reading";
import { Serif, T } from "@/components/text";
import { Cover, IconButton, UnderlineTabs } from "@/components/ui";
import { colors } from "@/constants/theme";
import { books } from "@/data/mock";

type Filter = "all" | "want_to_read" | "finished";

const GAP = 14;
const PADDING = 20;
const MAX_WIDTH = 520;

export default function LibraryScreen() {
  const [filter, setFilter] = useState<Filter>("all");
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, MAX_WIDTH) - PADDING * 2;
  const coverWidth = (contentWidth - GAP * 2) / 3;

  const current = books.find((b) => b.shelf === "reading");
  const shelved = books.filter((b) => b.shelf !== "reading");
  const shown =
    filter === "all" ? shelved : shelved.filter((b) => b.shelf === filter);
  const count = (shelf: Filter) =>
    shelved.filter((b) => b.shelf === shelf).length;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <ScrollView
        contentContainerClassName="self-center w-full gap-6 pb-10"
        contentContainerStyle={{
          maxWidth: MAX_WIDTH,
          paddingHorizontal: PADDING,
        }}
      >
        <View className="flex-row items-center justify-between pt-2">
          <Serif size={42}>Library</Serif>
          <View className="flex-row gap-2">
            <IconButton icon={Search} label="Search" />
            <IconButton icon={Bell} label="Notifications" />
          </View>
        </View>

        {current && <CurrentlyReading book={current} />}

        <View className="flex-row items-baseline justify-between">
          <Serif size={32}>Your shelves</Serif>
          <T size={13} color={colors.muted}>
            {shelved.length} books
          </T>
        </View>

        <UnderlineTabs
          tabs={[
            { key: "all", label: "All" },
            {
              key: "want_to_read",
              label: "Want to read",
              count: count("want_to_read"),
            },
            { key: "finished", label: "Finished", count: count("finished") },
          ]}
          active={filter}
          onChange={setFilter}
        />

        <View className="flex-row flex-wrap" style={{ gap: GAP, rowGap: 22 }}>
          {shown.map((book) => (
            <View key={book.id} style={{ width: coverWidth }} className="gap-2">
              <Cover
                title={book.title}
                author={book.author}
                color={book.color}
                width={coverWidth}
              />
              <T size={13} bold numberOfLines={2}>
                {book.title}
              </T>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
