/**
 * Games: the day streak with this week's strip, then today's trivia rounds.
 *
 * Design: design-system/ui_kits/app/GamesScreen.jsx
 */
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, View } from "react-native";

import { getTrivia, type TriviaHome, type TriviaRound } from "@/api";
import { roundMeta } from "@/trivia/format";
import { Badge, Button, Card, Icon, IconButton, Screen, Spinner, Text, useTheme } from "@/ui";

const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

function StreakCard({ home }: { home: TriviaHome }) {
  const t = useTheme();
  return (
    <Card padding={16} style={{ marginTop: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View>
          <Text style={{ fontFamily: t.font("display"), fontSize: 36, lineHeight: 38, color: t.palette.clay[500] }}>{home.streak}</Text>
          <Text variant="bodySm" color="muted">
            day streak
          </Text>
        </View>
        <Badge tone="clay" icon="flame">
          {`Best: ${home.best_streak}`}
        </Badge>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14 }}>
        {home.week.map((d, i) => {
          const isToday = d.day === home.today;
          return (
            <View key={d.day} style={{ alignItems: "center", gap: 6 }}>
              <View
                style={[
                  {
                    width: 34,
                    height: 34,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: d.played ? t.palette.clay[500] : isToday ? t.colors.surface.card : t.colors.surface.sunken,
                    borderWidth: isToday && !d.played ? 1.5 : 0,
                    borderStyle: "dashed",
                    borderColor: t.palette.clay[400],
                  },
                  t.cornerRadius.leafSm,
                ]}
              >
                {d.played ? <Icon name="flame" size={16} color={t.palette.paper[50]} /> : null}
              </View>
              <Text style={{ fontFamily: t.font("mono", "medium"), fontSize: 11, lineHeight: 13, color: isToday ? t.colors.text.heading : t.colors.text.subtle }}>
                {DAY_LETTERS[i]}
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

function RoundRow({ round, onOpen }: { round: TriviaRound; onOpen: () => void }) {
  const t = useTheme();
  const playable = round.status === "open" || round.status === "in_progress";
  const done = round.status === "done";
  const style = {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
    padding: 14,
    borderRadius: t.radius.lg,
    backgroundColor: playable ? t.colors.surface.card : t.colors.surface.sunken,
    boxShadow: playable ? t.shadows.sm : undefined,
  };
  const content = (
    <>
      <View
        style={[
          { width: 44, height: 44, alignItems: "center", justifyContent: "center", backgroundColor: playable ? t.palette.clay[50] : t.palette.moss[50] },
          t.cornerRadius.leafSm,
        ]}
      >
        <Icon name={playable ? "brain" : done ? "check" : "lock"} size={22} color={playable ? t.palette.clay[500] : t.palette.moss[600]} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="eyebrow">Daily round</Text>
        <Text variant="label" style={{ fontSize: 15, marginTop: 2 }} numberOfLines={2}>
          {round.title}
        </Text>
        <Text variant="bodySm" color="muted" style={{ fontSize: 13 }}>
          {roundMeta(round)}
        </Text>
      </View>
      {playable ? (
        <Button size="sm" variant="secondary" onPress={onOpen}>
          {round.status === "in_progress" ? "Resume" : "Play"}
        </Button>
      ) : done ? (
        <Badge tone="moss">Done</Badge>
      ) : null}
    </>
  );

  // Open rows have their own Play button, so only finished rows are tappable as a whole
  // (a button inside a button is invalid on the web and confuses screen readers).
  if (done) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`${round.title}, ${roundMeta(round)}. See standings`} onPress={onOpen} style={style}>
        {content}
      </Pressable>
    );
  }
  return <View style={style}>{content}</View>;
}

export default function GamesScreen() {
  const t = useTheme();
  const router = useRouter();
  const [home, setHome] = useState<TriviaHome | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setHome(await getTrivia());
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  // Reload when coming back from a round, so scores, ranks and the streak are current.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <IconButton icon="arrow-left" label="Back" size="sm" onPress={() => (router.canGoBack() ? router.back() : router.replace("/library"))} />
        <Text variant="h1">Games</Text>
      </View>

      {error ? (
        <Card variant="outline" style={{ marginTop: 16 }}>
          <Text color={t.colors.danger}>{error}</Text>
          <Button variant="ghost" size="sm" onPress={load} style={{ marginTop: 8 }}>
            Try again
          </Button>
        </Card>
      ) : null}

      {home === null ? (
        error ? null : <Spinner label="Loading today's rounds" style={{ alignSelf: "center", marginTop: 40 }} />
      ) : (
        <>
          <StreakCard home={home} />
          <Text variant="h2" style={{ fontSize: 23, lineHeight: 28, marginTop: 28, marginBottom: 12 }}>
            Today's rounds
          </Text>
          <View style={{ gap: 10 }}>
            {home.rounds.map((round) => (
              <RoundRow key={round.id} round={round} onOpen={() => router.push(`/trivia/${round.id}`)} />
            ))}
          </View>
          <Text variant="bodySm" color="subtle" align="center" style={{ marginTop: 20 }}>
            New rounds every day. Faster right answers score more.
          </Text>
        </>
      )}
    </Screen>
  );
}
