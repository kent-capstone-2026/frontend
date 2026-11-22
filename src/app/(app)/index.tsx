import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { listLibrary, type LibraryItem } from "@/api";
import { BookLink } from "@/library/BookLink";
import { progressOf, progressText, shelfOf, workId } from "@/library/shelves";
import { useProfile } from "@/profile/ProfileContext";
import { useCachedState } from "@/useCachedState";
import { Avatar, Badge, BookCover, Button, Card, Dialog, Icon, IconButton, ProgressBar, Screen, Tag, Text, useBreakpoint, useTheme } from "@/ui";

const recommendations = [
  { title: "The Secret History", author: "Donna Tartt", isbn: "9781400031702", match: 94, categories: ["Literary", "Classics"], reason: "you rated Rebecca 5 stars and Maya is reading it" },
  { title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", isbn: "9781571313560", match: 92, categories: ["Nature"], reason: "you enjoy thoughtful stories about our connection to nature" },
  { title: "Piranesi", author: "Susanna Clarke", isbn: "9781635575637", match: 90, categories: ["Literary"], reason: "you enjoy atmospheric worlds and Ines loved this one" },
];

export default function HomeScreen() {
  const t = useTheme();
  const { isPhone } = useBreakpoint();
  const router = useRouter();
  const { profile } = useProfile();
  const [category, setCategory] = useState("For you");
  const [saved, setSaved] = useState<string[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [why, setWhy] = useState(false);
  const [dialog, setDialog] = useState<"notifications" | "offers" | null>(null);
  const pick = recommendations.find((book) => !dismissed.includes(book.title) && (category === "For you" || book.categories.includes(category)));
  const onBrand = t.colors.text.onBrand;
  // The same cached library the Library tab uses; the book shown is the one it calls current.
  const [library] = useCachedState<LibraryItem[] | null>("/library", null);
  useFocusEffect(useCallback(() => { listLibrary().catch(() => undefined); }, []));
  const current = library?.find((book) => shelfOf(book.reading_progress) === "reading");

  return (
    <Screen width="content" contentStyle={{ paddingBottom: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Text variant="h2" style={{ fontSize: 25 }}>Bookbinding</Text>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <IconButton icon="search" label="Search books" size="sm" onPress={() => router.navigate("/scan?tab=manual")} />
          <IconButton icon="bell" label="Notifications" size="sm" onPress={() => setDialog("notifications")} />
          <Pressable accessibilityRole="button" accessibilityLabel="Profile" onPress={() => router.navigate("/profile")}>
            <Avatar name={profile.name} tone={profile.avatarTone} src={profile.photo} size={36} />
          </Pressable>
        </View>
      </View>

      {current ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Continue ${current.book_name}`}
          onPress={() => {
            const id = workId(current);
            if (id) router.push(`/book/${id}`);
            else router.navigate("/library");
          }}
        >
          <Card padding={10} style={{ marginBottom: 26 }}>
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <BookCover title={current.book_name} author={current.authors[0]} src={current.cover_url ?? undefined} width={44} />
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                  <Text variant="label" numberOfLines={1} style={{ flex: 1 }}>{current.book_name}</Text>
                  <Text variant="numeral" color="muted" style={{ fontSize: 12 }}>{progressText(current)}</Text>
                </View>
                <ProgressBar value={progressOf(current)} size="sm" />
              </View>
              <Icon name="chevron-right" size={18} color={t.palette.bark[400]} />
            </View>
          </Card>
        </Pressable>
      ) : null}

      <Text variant="eyebrow">Picked for you · today</Text>
      <Text variant="h1" style={{ fontSize: 34, lineHeight: 40, marginBottom: 12 }}>Your next read</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 16 }}>
        {["For you", "Nature", "Literary", "Classics"].map((name) => (
          <Tag key={name} selected={category === name} icon={name === "For you" ? "sparkles" : name === "Nature" ? "leaf" : undefined} onPress={() => { setCategory(name); setWhy(false); }}>
            {name}
          </Tag>
        ))}
      </ScrollView>

      {pick ? (
        <Card variant="brand" shape="leaf" padding={isPhone ? 18 : 24}>
          <View style={{ flexDirection: "row", gap: 16 }}>
            <BookLink isbn={pick.isbn} title={pick.title}>
              <BookCover title={pick.title} author={pick.author} isbn={pick.isbn} width={isPhone ? 112 : 160} />
            </BookLink>
            <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
              <Badge tone="ochre" variant="solid" icon="sparkles">{`${pick.match}% match`}</Badge>
              <Text variant="h2" color={onBrand} style={{ fontSize: isPhone ? 25 : 32, lineHeight: isPhone ? 28 : 36, marginTop: 4 }}>{pick.title}</Text>
              <Text variant="bodySm" color={t.palette.moss[100]}>{pick.author}</Text>
              <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
                <Avatar name="Maya Okafor" size={22} tone="berry" style={{ borderWidth: 2, borderColor: t.palette.moss[100] }} />
                <Avatar name="Leo Brandt" size={22} tone="slate" style={{ marginLeft: -8, borderWidth: 2, borderColor: t.palette.moss[100] }} />
                <Text variant="bodySm" color={t.palette.moss[100]} style={{ fontSize: 11, marginLeft: 6, flexShrink: 1 }}>2 friends read this</Text>
              </View>
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 8, backgroundColor: "rgba(0,0,0,0.16)", borderRadius: t.radius.md, padding: 12, marginTop: 16 }}>
            <Icon name="git-branch" size={16} color={onBrand} style={{ marginTop: 2 }} />
            <Text variant="bodySm" color={onBrand} style={{ flex: 1, lineHeight: 21 }}>Because {pick.reason}.</Text>
          </View>
          {why ? (
            <Text variant="bodySm" color={t.palette.moss[100]} style={{ marginTop: 12, lineHeight: 21 }}>
              This sample pick combines your reading tastes, past ratings, and books your friends enjoyed.
            </Text>
          ) : null}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
            <Button size="sm" variant="highlight" icon={saved.includes(pick.title) ? "check" : "bookmark-plus"} onPress={() => setSaved((current) => current.includes(pick.title) ? current : [...current, pick.title])} style={{ flex: 1, paddingHorizontal: 8 }}>
              {saved.includes(pick.title) ? "On your list" : "Want to read"}
            </Button>
            <Button size="sm" variant="outline" icon="shopping-bag" onPress={() => setDialog("offers")} style={{ flex: 1 }}>Get it</Button>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16 }}>
            <Pressable accessibilityRole="button" onPress={() => { setDismissed((current) => [...current, pick.title]); setWhy(false); }} style={{ flexDirection: "row", gap: 6, alignItems: "center", minHeight: 28 }}>
              <Icon name="thumbs-down" size={15} color={t.palette.moss[100]} />
              <Text variant="bodySm" color={t.palette.moss[100]}>Not for me</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: why }} onPress={() => setWhy(!why)} style={{ flexDirection: "row", gap: 4, alignItems: "center", minHeight: 28 }}>
              <Text variant="bodySm" color={t.palette.moss[100]}>Why this pick?</Text>
              <Icon name={why ? "chevron-up" : "chevron-down"} size={14} color={t.palette.moss[100]} />
            </Pressable>
          </View>
        </Card>
      ) : (
        <Card>
          <Text variant="h3">All caught up</Text>
          <Text color="muted" style={{ marginTop: 8 }}>Try another category or take another look at your picks.</Text>
          <Button variant="ghost" onPress={() => setDismissed([])} style={{ marginTop: 12 }}>Reset picks</Button>
        </Card>
      )}

      <Dialog open={dialog !== null} title={dialog === "notifications" ? "Notifications" : `Get ${pick?.title ?? "this book"}`} description={dialog === "notifications" ? "You’re all caught up. New reading updates will appear here." : "Buying and borrowing options will appear here."} onClose={() => setDialog(null)} actions={<Button variant="outline" onPress={() => setDialog(null)}>Close</Button>} />
    </Screen>
  );
}
