import type { ReactNode } from "react";
import { ScrollView } from "react-native";

export function FavoritesCarousel({ children, itemWidth, onScroll }: { children: ReactNode; itemWidth: number; onScroll?: () => void }) {
  return (
    <ScrollView onScroll={(event) => { if (event.nativeEvent.contentOffset.x > 12) onScroll?.(); }} scrollEventThrottle={16} horizontal accessibilityLabel="Pinned favorites" showsHorizontalScrollIndicator snapToInterval={itemWidth + 12} decelerationRate="fast" contentContainerStyle={{ gap: 12, paddingBottom: 8 }}>
      {children}
    </ScrollView>
  );
}
