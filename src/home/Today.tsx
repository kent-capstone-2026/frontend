/**
 * Two cards about today, side by side (stacked on a phone): the day's trivia rounds, and the
 * latest post from the readers you follow. Either hides if it can't be loaded.
 */
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";

import { apiAsset, getFeed, getTrivia, type CommunityPost, type TriviaHome } from "@/api";
import { Avatar, Card, Icon, Text, useBreakpoint, useTheme } from "@/ui";

function triviaLine(trivia: TriviaHome): string {
  const waiting = trivia.rounds.filter((round) => round.status === "open" || round.status === "in_progress").length;
  if (waiting) return `${waiting} ${waiting === 1 ? "round" : "rounds"} waiting for you`;
  return trivia.rounds.length ? "You've played every round today" : "No rounds today";
}

function postLine(post: CommunityPost): string {
  if (post.spoiler) return "Shared a post with spoilers";
  if (post.text) return post.text;
  if (post.book) return `Shared ${post.book.book_name}`;
  return post.kind === "photo" ? "Shared a photo" : post.kind === "poll" ? "Started a poll" : "Shared a post";
}

export function Today() {
  const t = useTheme();
  const router = useRouter();
  const { isPhone } = useBreakpoint();
  const [trivia, setTrivia] = useState<TriviaHome | null>(null);
  const [post, setPost] = useState<CommunityPost | null | undefined>(undefined);

  // On every visit, not once: a round played or a post made elsewhere should show on return.
  useFocusEffect(useCallback(() => {
    getTrivia().then(setTrivia).catch(() => undefined);
    getFeed().then((posts) => setPost(posts.find((p) => !p.own) ?? null)).catch(() => undefined);
  }, []));

  if (!trivia && post === undefined) return null;

  return (
    <View style={{ marginTop: 36, flexDirection: isPhone ? "column" : "row", gap: 12 }}>
      {trivia ? (
        <Card variant="outline" padding={16} onPress={() => router.navigate("/games")} accessibilityLabel="Today's trivia" style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon name="trophy" size={16} color={t.palette.clay[500]} />
            <Text variant="eyebrow" style={{ flex: 1 }}>Today’s trivia</Text>
            <Icon name="chevron-right" size={16} color={t.palette.bark[400]} />
          </View>
          <Text variant="h3" style={{ fontSize: 18, lineHeight: 23, marginTop: 8 }}>{triviaLine(trivia)}</Text>
          <Text variant="bodySm" color="muted" style={{ marginTop: 4 }}>
            {trivia.streak ? `${trivia.streak}-day streak. Keep it going.` : "Play today to start a streak."}
          </Text>
        </Card>
      ) : null}
      {post !== undefined ? (
        <Card padding={16} onPress={() => router.navigate("/community")} accessibilityLabel="Community" style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon name="users" size={16} color={t.palette.moss[500]} />
            <Text variant="eyebrow" style={{ flex: 1 }}>From your community</Text>
            <Icon name="chevron-right" size={16} color={t.palette.bark[400]} />
          </View>
          {post ? (
            <View style={{ flexDirection: "row", gap: 10, marginTop: 10, alignItems: "flex-start" }}>
              <Avatar name={post.author.name} tone={post.author.avatar_tone} src={apiAsset(post.author.photo)} size={32} />
              <View style={{ flex: 1 }}>
                <Text variant="label" numberOfLines={1}>{post.author.name}</Text>
                <Text variant="bodySm" color="muted" numberOfLines={2} style={{ lineHeight: 20 }}>{postLine(post)}</Text>
              </View>
            </View>
          ) : (
            <>
              <Text variant="h3" style={{ fontSize: 18, lineHeight: 23, marginTop: 8 }}>It’s quiet in here</Text>
              <Text variant="bodySm" color="muted" style={{ marginTop: 4 }}>Follow a few readers to see what they’re reading.</Text>
            </>
          )}
        </Card>
      ) : null}
    </View>
  );
}
