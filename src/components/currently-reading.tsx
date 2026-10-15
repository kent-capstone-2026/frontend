import { View } from "react-native";

import { Serif, T } from "@/components/text";
import { Cover } from "@/components/ui";
import { colors } from "@/constants/theme";
import { ShelfBook } from "@/data/mock";

export function CurrentlyReading({ book }: { book: ShelfBook }) {
  const pages = book.pages ?? 0;
  const page = book.currentPage ?? 0;
  const percent = pages ? Math.round((page / pages) * 100) : 0;

  return (
    <View
      className="flex-row gap-4 rounded-3xl p-4"
      style={{
        backgroundColor: colors.forest,
        shadowColor: colors.forestDark,
        shadowOpacity: 1,
        shadowRadius: 0,
        shadowOffset: { width: 0, height: 5 },
        elevation: 4,
      }}
    >
      <Cover
        title={book.title}
        author={book.author}
        color={book.color}
        width={88}
      />
      <View className="flex-1 justify-center gap-1">
        <T size={11} color="#DCE6CF" tracking={1.5}>
          CURRENTLY READING
        </T>
        <Serif size={28} color={colors.white} numberOfLines={2}>
          {book.title}
        </Serif>
        <T size={14} color="#F0E2B6">
          {book.author}
        </T>
        <View
          className="mt-2 h-2 overflow-hidden rounded-full"
          style={{ backgroundColor: colors.forestDark }}
        >
          <View
            className="h-full rounded-full"
            style={{ width: `${percent}%`, backgroundColor: colors.mustard }}
          />
        </View>
        <T size={12} color="#DCE6CF">
          p. {page} of {pages} · {percent}%
        </T>
      </View>
    </View>
  );
}
