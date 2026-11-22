/**
 * Playing one trivia round: a question at a time against a 15-second clock, then the score and
 * the round's standings. The server keeps the real clock and does the scoring; the countdown
 * here is only the display.
 *
 * Design: design-system/ui_kits/app/TriviaScreen.jsx
 */
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";

import { answerTrivia, getTriviaStandings, playTriviaRound, type TriviaAnswer, type TriviaPlay, type TriviaStandings } from "@/api";
import { ordinal } from "@/trivia/format";
import { AnswerOption, Button, Card, Icon, IconButton, LeaderboardRow, ProgressBar, Screen, Spinner, Text, Toast, useTheme, type AnswerState } from "@/ui";

const LETTERS = ["A", "B", "C", "D"];

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

function Results({ standings, onDone }: { standings: TriviaStandings; onDone: () => void }) {
  const t = useTheme();
  const { round, you } = standings;
  const others = standings.entries.some((e) => e.is_you) ? standings.entries : [...standings.entries, ...(you ? [you] : [])];
  return (
    <View style={{ gap: 10 }}>
      <View style={{ alignItems: "center", gap: 10, paddingVertical: 24 }}>
        <Text variant="eyebrow">{round.title} · complete</Text>
        <Text style={{ fontFamily: t.font("display"), fontSize: 96, lineHeight: 100, color: t.palette.moss[600] }}>{round.score ?? 0}</Text>
        <Text color="muted" align="center" style={{ maxWidth: 280 }}>
          {you ? `${ordinal(you.rank)} of ${standings.players} today, with ${you.correct} of ${round.question_count} right.` : "points"}
        </Text>
      </View>
      <Text variant="h2" style={{ fontSize: 22, lineHeight: 26 }}>
        Standings
      </Text>
      <Card padding={6}>
        {others.map((e) => (
          <LeaderboardRow key={`${e.rank}-${e.name}-${e.is_you}`} rank={e.rank} name={e.name} points={e.points} detail={`${e.correct} of ${round.question_count} right`} isYou={e.is_you} />
        ))}
      </Card>
      <Button size="lg" fullWidth iconRight="arrow-right" onPress={onDone} style={{ marginTop: 16 }}>
        Back to games
      </Button>
    </View>
  );
}

export default function TriviaScreen() {
  const t = useTheme();
  const router = useRouter();
  const roundId = Number(useLocalSearchParams<{ id: string }>().id);

  const [play, setPlay] = useState<TriviaPlay | null>(null);
  const [pick, setPick] = useState<number | null>(null); // -1 = time ran out
  const [result, setResult] = useState<TriviaAnswer | null>(null);
  const [standings, setStandings] = useState<TriviaStandings | null>(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const deadline = useRef(0);

  const back = () => (router.canGoBack() ? router.back() : router.replace("/games"));

  const showResults = useCallback(async () => {
    try {
      setStandings(await getTriviaStandings(roundId));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [roundId]);

  /** Ask the server for the next question, which starts its clock there too. */
  const nextQuestion = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      const next = await playTriviaRound(roundId);
      setPlay(next);
      setPick(null);
      setResult(null);
      if (next.question) {
        deadline.current = Date.now() + next.question.seconds * 1000;
        setTimeLeft(next.question.seconds);
      } else {
        await showResults();
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }, [roundId, showResults]);

  useEffect(() => {
    nextQuestion();
  }, [nextQuestion]);

  const choose = useCallback(
    async (choice: number | null) => {
      if (pick !== null || !play?.question) return;
      setPick(choice ?? -1);
      try {
        setResult(await answerTrivia(roundId, choice));
      } catch (e) {
        setError(errorMessage(e));
      }
    },
    [pick, play, roundId],
  );

  // The on-screen countdown. When it runs out, the question is sent as unanswered.
  useEffect(() => {
    if (!play?.question || pick !== null) return;
    const tick = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setTimeLeft(left);
      if (left === 0) choose(null);
    }, 250);
    return () => clearInterval(tick);
  }, [play, pick, choose]);

  if (standings) {
    return (
      <Screen width="narrow">
        <Results standings={standings} onDone={back} />
      </Screen>
    );
  }

  const question = play?.question;
  const total = play?.round.question_count ?? 5;
  const answered = result ? result.play.answered : (play?.answered ?? 0);
  const score = result ? result.play.score : (play?.score ?? 0);
  const finished = result?.play.round.status === "done";

  const stateOf = (k: number): AnswerState => {
    if (!result) return pick === k ? "selected" : "idle";
    // Out of time (by the server's clock): show the answer without making it look picked.
    if (k === result.correct_index) return result.timed_out ? "revealed" : "correct";
    return k === pick ? "wrong" : "dimmed";
  };

  return (
    <Screen width="narrow">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <IconButton icon="x" label="Quit" size="sm" onPress={back} />
        <ProgressBar value={answered} max={total} tone="ink" size="sm" style={{ flex: 1 }} />
        <Text variant="numeral" style={{ fontSize: 14 }}>
          {score}
        </Text>
      </View>

      {error ? (
        <Card variant="outline" style={{ marginTop: 20 }}>
          <Text color={t.colors.danger}>{error}</Text>
          <Button variant="ghost" size="sm" onPress={nextQuestion} style={{ marginTop: 8 }}>
            Try again
          </Button>
        </Card>
      ) : null}

      {!question ? (
        error ? null : <Spinner label="Getting the question" style={{ alignSelf: "center", marginTop: 60 }} />
      ) : (
        <View style={{ paddingTop: 28 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text variant="eyebrow">
              Question {question.index + 1} of {total}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Icon name="timer" size={16} color={timeLeft <= 5 && pick === null ? t.palette.clay[500] : t.colors.text.heading} />
              <Text variant="numeral" color={timeLeft <= 5 && pick === null ? t.palette.clay[500] : "heading"} style={{ fontSize: 15 }}>
                00:{String(timeLeft).padStart(2, "0")}
              </Text>
            </View>
          </View>

          <Text variant="h2" style={{ marginTop: 14, marginBottom: 26, fontSize: 24, lineHeight: 30 }}>
            {question.text}
          </Text>

          <View style={{ gap: 9 }}>
            {question.options.map((option, k) => (
              <AnswerOption key={option} letter={LETTERS[k]} state={stateOf(k)} disabled={pick !== null} onPress={() => choose(k)}>
                {option}
              </AnswerOption>
            ))}
          </View>

          {result ? (
            <View style={{ gap: 12, marginTop: 24 }}>
              <Toast
                tone={result.correct ? "reward" : "neutral"}
                icon={result.correct ? "sparkles" : "book-open"}
                title={result.correct ? `Correct! +${result.points}` : result.timed_out ? "Time's up" : "Not quite"}
                message={result.correct ? "Faster answers score more." : `It was ${question.options[result.correct_index]}.`}
                style={{ maxWidth: "100%", alignSelf: "stretch" }}
              />
              <Button fullWidth size="lg" variant="secondary" iconRight="arrow-right" loading={busy} onPress={finished ? showResults : nextQuestion}>
                {finished ? "See standings" : "Next question"}
              </Button>
            </View>
          ) : null}
        </View>
      )}
    </Screen>
  );
}
