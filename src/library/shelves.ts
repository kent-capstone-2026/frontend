import type { LibraryItem, ReadingProgress } from "@/api";

/** The shelves the app shows. The API's finer reading steps all count as "reading". */
export type Shelf = "want" | "reading" | "finished";

export const SHELF_LABEL: Record<Shelf, string> = {
  want: "Want to read",
  reading: "Reading",
  finished: "Finished",
};

export function shelfOf(progress: ReadingProgress): Shelf {
  if (progress === "not_started") return "want";
  if (progress === "done") return "finished";
  return "reading";
}

/** The progress to store when a book moves to `shelf`, keeping a finer reading step if it has one. */
export function progressFor(
  shelf: Shelf,
  current?: ReadingProgress,
): ReadingProgress {
  if (shelf === "want") return "not_started";
  if (shelf === "finished") return "done";
  return current && shelfOf(current) === "reading" ? current : "just_started";
}

const PERCENT: Record<ReadingProgress, number> = {
  not_started: 0,
  just_started: 15,
  halfway: 50,
  almost_finished: 85,
  done: 100,
};

export const PROGRESS_LABEL: Record<ReadingProgress, string> = {
  not_started: "Not started",
  just_started: "Just started",
  halfway: "Halfway",
  almost_finished: "Almost finished",
  done: "Finished",
};

export function percentRead(progress: ReadingProgress): number {
  return PERCENT[progress];
}

type Progress = { reading_progress: ReadingProgress; progress_percent?: number | null };

/** How far through, for a progress bar: the real percentage when known, else the stage's. */
export function progressOf(item: Progress): number {
  return item.progress_percent ?? PERCENT[item.reading_progress];
}

/** "42%" when the percentage is known, else the stage ("Halfway"). */
export function progressText(item: Progress): string {
  return item.progress_percent != null ? `${item.progress_percent}%` : PROGRESS_LABEL[item.reading_progress];
}

/** "/works/OL893414W" → "OL893414W", the id in a book page URL. */
export function workId(
  item: Pick<LibraryItem, "open_library_key">,
): string | null {
  return item.open_library_key?.replace(/^\/works\//, "") ?? null;
}
