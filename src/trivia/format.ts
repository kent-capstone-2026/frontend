import type { TriviaRound } from "@/api";

export function ordinal(n: number): string {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}

export function closesIn(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  return hours >= 1 ? `Closes in ${hours}h` : `Closes in ${Math.max(1, Math.floor(seconds / 60))}m`;
}

/** The line under a round's title on the games page. */
export function roundMeta(round: TriviaRound): string {
  const played = `${round.players} played`;
  switch (round.status) {
    case "done":
      return `You scored ${round.score} · ${ordinal(round.rank ?? 1)} of ${round.players}`;
    case "in_progress":
      return `In progress · ${closesIn(round.closes_in_seconds)}`;
    case "closed":
      return "Closed";
    default:
      return `${closesIn(round.closes_in_seconds)} · ${played}`;
  }
}
