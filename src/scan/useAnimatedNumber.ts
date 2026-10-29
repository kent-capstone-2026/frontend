/**
 * Numbers that glide instead of jump.
 *
 * A counter fed by polling gets a new target every few seconds, and the difference can be
 * 300 tokens one time and 30,000 the next. Animating every change over the same fixed beat
 * (rather than at a fixed speed) keeps it looking like one steady meter, the way a terminal
 * token counter ticks. Ease-out, so each update lands softly before the next poll.
 */
import { useEffect, useRef, useState } from "react";

export const COUNTER_BEAT_MS = 1500;

export function useAnimatedNumber(target: number, durationMs = COUNTER_BEAT_MS): number {
  // Starts from 0 so the first value counts up when the meter appears.
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const from = shownRef.current;
    const delta = target - from;
    if (delta === 0) return;
    const start = Date.now();
    const step = () => {
      const progress = Math.min(1, (Date.now() - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = progress < 1 ? from + delta * eased : target;
      shownRef.current = value;
      setShown(value);
      if (progress < 1) frame.current = requestAnimationFrame(step);
    };
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(step);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [target, durationMs]);

  return shown;
}

/** The current time, refreshed every `everyMs`, for live clocks. */
export function useNow(everyMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  return now;
}

export function formatThousands(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
