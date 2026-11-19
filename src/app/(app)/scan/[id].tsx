/**
 * One scan, from queued to confirmed. While the worker reads the photos this screen polls
 * the scan every two seconds. Once it is ready, every book the model found is listed with
 * its Open Library match; the user fixes titles, picks among candidates, removes mistakes,
 * and finally adds the lot to their library.
 */
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View, type TextStyle } from "react-native";

import { useCachedState } from "@/useCachedState";
import { cancelScan, confirmScan, deleteScan, getScan, updateScanItem, type Candidate, type ConfirmResult, type Scan, type ScanItem, type ScanMeter } from "@/api";
import { formatClock, formatThousands, useAnimatedNumber, useNow } from "@/scan/useAnimatedNumber";
import { Badge, BookCover, Button, Card, Checkbox, Dialog, IconButton, Input, Screen, Spinner, Text, useTheme, type BadgeTone } from "@/ui";

const POLL_MS = 2000;

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

function selectedCandidate(item: ScanItem): Candidate | undefined {
  return item.candidates.find((c) => c.open_library_key === item.selected_key);
}

function ordinal(n: number): string {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  const suffix = { 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th";
  return `${n}${suffix}`;
}

const STATE_LABEL: Record<ScanItem["match_state"], { label: string; tone: BadgeTone }> = {
  matched: { label: "Matched", tone: "moss" },
  needs_review: { label: "Check this", tone: "ochre" },
  not_found: { label: "Not found", tone: "clay" },
};

export default function ScanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const t = useTheme();
  const [scan, setScan] = useCachedState<Scan | null>(`/scans/${id}`, null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ScanItem | null>(null);
  const [addUnmatched, setAddUnmatched] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<ConfirmResult | null>(null);
  const [askingDelete, setAskingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const next = await getScan(id);
      setScan(next);
      setError(null);
      if (next.status === "queued" || next.status === "processing") {
        timer.current = setTimeout(load, POLL_MS);
      }
    } catch (e) {
      setError(errorMessage(e));
      // Keep trying: the network may just be flaky mid-scan.
      timer.current = setTimeout(load, POLL_MS * 2);
    }
  }, [id, setScan]);

  useEffect(() => {
    load();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [load]);

  function replaceItem(updated: ScanItem) {
    setScan((current) => (current ? { ...current, items: current.items.map((i) => (i.id === updated.id ? updated : i)) } : current));
    setEditing((current) => (current && current.id === updated.id ? updated : current));
  }

  async function patch(item: ScanItem, body: Parameters<typeof updateScanItem>[2]) {
    if (!scan) return;
    try {
      replaceItem(await updateScanItem(scan.id, item.id, body));
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function cancel() {
    if (!scan) return;
    try {
      setScan(await cancelScan(scan.id));
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function confirm() {
    if (!scan) return;
    setConfirming(true);
    try {
      setResult(await confirmScan(scan.id, { add_unmatched_as_custom: addUnmatched }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setConfirming(false);
    }
  }

  const goToLibrary = () => router.replace("/library");

  async function remove() {
    if (!scan) return;
    setDeleting(true);
    try {
      await deleteScan(scan.id);
      goToLibrary();
    } catch (e) {
      setError(errorMessage(e));
      setDeleting(false);
      setAskingDelete(false);
    }
  }

  // The same confirmation wherever a scan can be thrown away.
  const deleteDialog = (
    <Dialog
      open={askingDelete}
      title="Delete this scan?"
      description="The photos and the books it found will be deleted. Anything already added to your library stays."
      onClose={() => (deleting ? undefined : setAskingDelete(false))}
      actions={
        <>
          <Button variant="ghost" disabled={deleting} onPress={() => setAskingDelete(false)}>
            Keep it
          </Button>
          <Button variant="secondary" icon="trash" loading={deleting} onPress={remove}>
            Delete
          </Button>
        </>
      }
    />
  );

  if (!scan) {
    return (
      <Screen center scroll={false}>
        {error ? <Text color="danger">{error}</Text> : <Spinner size="lg" label="Opening scan" style={{ alignSelf: "center" }} />}
      </Screen>
    );
  }

  // --- Waiting on the worker --------------------------------------------------------------
  if (scan.status === "queued" || scan.status === "processing") {
    const queued = scan.status === "queued";
    const nobodyReading = scan.readers_online === 0;
    const position = scan.queue_position ?? 1;
    const audible = scan.source === "audible";
    const title = queued ? (position === 1 ? "You're next in line" : `${ordinal(position)} in line`) : audible ? "Fetching your Audible library…" : "Reading your shelf…";
    const detail = queued
      ? nobodyReading
        ? `No reader is running right now. Your ${audible ? "import" : "photos"} will be picked up the moment one comes online.`
        : position === 1
          ? `A reader will pick your ${audible ? "import" : "photos"} up as soon as it finishes what it is on.`
          : `${position - 1} ${position - 1 === 1 ? "scan is" : "scans are"} ahead of you.`
      : (scan.progress ?? "Getting started…");
    return (
      <Screen center>
        <Card variant="brand" shape="leaf">
          <Spinner tone="onBrand" size="lg" style={{ alignSelf: "center", marginBottom: 16 }} accessibilityLabel={queued ? "Waiting in the queue" : "Reading your shelf"} />
          <Text variant="eyebrow" color="onBrand" align="center">
            {queued ? "In the queue" : "Scanning"}
          </Text>
          <Text variant="h2" color="onBrand" align="center">
            {title}
          </Text>
          <Text color="onBrand" align="center" style={{ marginTop: 8 }}>
            {detail}
          </Text>
          {!queued ? <ScanMeterRow meter={scan.meter} startedAt={scan.started_at} /> : null}
          {!queued && !audible ? (
            <Text variant="bodySm" color="onBrand" align="center" style={{ marginTop: 6, opacity: 0.8 }}>
              It takes a closer look at anything it cannot read, so a full shelf can take a few minutes.
            </Text>
          ) : null}
          {!queued && audible ? (
            <Text variant="bodySm" color="onBrand" align="center" style={{ marginTop: 6, opacity: 0.8 }}>
              Every title is looked up on Open Library, so a large library takes a few minutes.
            </Text>
          ) : null}
          {queued && nobodyReading ? (
            <View style={{ alignSelf: "center", marginTop: 12 }}>
              <Badge tone="ochre" variant="solid" icon="pause">
                Readers offline
              </Badge>
            </View>
          ) : queued ? (
            <View style={{ alignSelf: "center", marginTop: 12 }}>
              <Badge tone="moss" variant="solid" icon="book-open">
                {`${scan.readers_online} ${scan.readers_online === 1 ? "reader" : "readers"} online`}
              </Badge>
            </View>
          ) : null}
          <Button variant="outline" icon="x" style={{ alignSelf: "center", marginTop: 20 }} onPress={cancel}>
            Cancel scan
          </Button>
        </Card>
        {error ? (
          <Text color="danger" align="center" style={{ marginTop: 12 }}>
            {error}
          </Text>
        ) : null}
      </Screen>
    );
  }

  if (scan.status === "failed" || scan.status === "cancelled" || scan.status === "expired") {
    const heading = { failed: "That scan did not work", cancelled: "Scan cancelled", expired: "This scan expired" }[scan.status];
    const detail =
      scan.status === "failed"
        ? (scan.error ?? (scan.source === "audible" ? "The library could not be imported." : "The photos could not be read."))
        : scan.status === "cancelled"
          ? "Nothing was added to your library."
          : "Scans are kept for a week to be reviewed; this one was not confirmed in time, so its photos and books were deleted.";
    return (
      <Screen center>
        <Card variant="outline">
          <Text variant="h2">{heading}</Text>
          <Text color="muted" style={{ marginTop: 8 }}>
            {detail}
          </Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
            {scan.source === "audible" ? (
              <Button icon="headphones" onPress={() => router.replace("/audible")}>
                Back to Audible
              </Button>
            ) : (
              <Button icon="camera" onPress={() => router.replace("/scan")}>
                Scan again
              </Button>
            )}
            <Button variant="ghost" onPress={goToLibrary}>
              Back to library
            </Button>
            <Button variant="ghost" icon="trash" onPress={() => setAskingDelete(true)}>
              Delete
            </Button>
          </View>
          {error ? (
            <Text color="danger" style={{ marginTop: 12 }}>
              {error}
            </Text>
          ) : null}
        </Card>
        {deleteDialog}
      </Screen>
    );
  }

  // --- Confirmed --------------------------------------------------------------------------
  if (result || scan.confirmed_at) {
    const added = scan.items.filter((i) => i.added_to_shelf).length;
    return (
      <Screen center>
        <Card variant="brand" shape="leaf">
          <Text variant="eyebrow" color="onBrand">
            {scan.source === "barcodes" ? "Barcodes scanned" : "Shelf scanned"}
          </Text>
          <Text variant="h2" color="onBrand">
            {result ? `${result.added + result.custom} ${result.added + result.custom === 1 ? "book" : "books"} added` : `${added} ${added === 1 ? "book" : "books"} on your shelf`}
          </Text>
          {result ? (
            <Text color="onBrand" style={{ marginTop: 8 }}>
              {[
                result.already_owned ? `${result.already_owned} already on your shelf` : null,
                result.custom ? `${result.custom} added without an Open Library match` : null,
                result.skipped ? `${result.skipped} left out` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          ) : null}
          <Button variant="highlight" icon="library" style={{ marginTop: 20 }} onPress={goToLibrary}>
            See your library
          </Button>
        </Card>
      </Screen>
    );
  }

  // --- Review -----------------------------------------------------------------------------
  const live = scan.items.filter((i) => !i.removed);
  const removed = scan.items.filter((i) => i.removed);
  const counts = { matched: 0, needs_review: 0, not_found: 0 };
  for (const item of live) counts[item.match_state] += 1;
  const willAdd = live.filter((i) => i.selected_key || addUnmatched).length;

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 }}>
        <IconButton icon="arrow-left" label="Back to library" variant="ghost" onPress={goToLibrary} />
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow">Review</Text>
          <Text variant="h1">
            {live.length} {live.length === 1 ? "book" : "books"} found
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        <Badge tone="moss">{`${counts.matched} matched`}</Badge>
        {counts.needs_review ? <Badge tone="ochre">{`${counts.needs_review} to check`}</Badge> : null}
        {counts.not_found ? <Badge tone="clay">{`${counts.not_found} not found`}</Badge> : null}
      </View>
      <Text variant="bodySm" color="muted" style={{ marginBottom: 16 }}>
        Tap a book to fix its title, choose a different edition, or remove it. Nothing is added until you confirm.
      </Text>

      {error ? (
        <Text color="danger" style={{ marginBottom: 12 }}>
          {error}
        </Text>
      ) : null}

      <View style={{ gap: 10 }}>
        {live.map((item) => {
          const chosen = selectedCandidate(item);
          const state = STATE_LABEL[item.match_state];
          return (
            <Card key={item.id} padding={12}>
              <View style={{ flexDirection: "row", gap: 14 }}>
                {/* The text is the tap target; the remove button sits beside it so buttons never nest. */}
                <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${item.title}`} onPress={() => setEditing(item)} style={{ flex: 1, flexDirection: "row", gap: 14 }}>
                <BookCover size="xs" title={chosen?.book_name ?? item.title} author={chosen?.authors[0] ?? item.authors[0]} src={chosen?.cover_url ?? undefined} tone={chosen ? "moss" : "paper"} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text variant="h3" numberOfLines={2}>
                    {chosen?.book_name ?? item.title}
                  </Text>
                  <Text variant="bodySm" color="muted" numberOfLines={1}>
                    {(chosen?.authors ?? item.authors).join(", ") || "Unknown author"}
                    {chosen?.first_publish_year ? ` · ${chosen.first_publish_year}` : ""}
                  </Text>
                  {item.raw_text && item.raw_text !== item.title ? (
                    <Text variant="bodySm" color="subtle" numberOfLines={1} style={{ fontFamily: t.font("mono", "regular") }}>
                      Read as: {item.raw_text}
                    </Text>
                  ) : null}
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 }}>
                    <Badge tone={state.tone}>{state.label}</Badge>
                    {item.source !== "read" ? <Badge tone="neutral">{item.source === "inferred" ? "Guessed from context" : "Text hidden"}</Badge> : null}
                    {item.confidence === "low" ? <Badge tone="neutral">Low confidence</Badge> : null}
                    {item.out_of_frame ? <Badge tone="slate">Not on the shelf</Badge> : null}
                    {item.shelf ? <Badge tone="neutral">{`Shelf ${item.shelf}`}</Badge> : null}
                  </View>
                </View>
                </Pressable>
                <IconButton icon="x" label={`Remove ${item.title}`} size="sm" variant="ghost" onPress={() => patch(item, { removed: true })} />
              </View>
            </Card>
          );
        })}
      </View>

      {removed.length ? (
        <View style={{ marginTop: 20, gap: 6 }}>
          <Text variant="label" color="muted">
            Removed
          </Text>
          {removed.map((item) => (
            <View key={item.id} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Text variant="bodySm" color="subtle" style={{ flex: 1, textDecorationLine: "line-through" }} numberOfLines={1}>
                {item.title}
              </Text>
              <Button size="sm" variant="ghost" icon="rotate-ccw" onPress={() => patch(item, { removed: false })}>
                Restore
              </Button>
            </View>
          ))}
        </View>
      ) : null}

      <Card variant="ochre" shape="leaf" style={{ marginTop: 24 }}>
        {counts.not_found ? (
          <Checkbox checked={addUnmatched} onChange={setAddUnmatched} label={`Also add the ${counts.not_found} ${counts.not_found === 1 ? "book" : "books"} without a match, by title`} style={{ marginBottom: 12 }} />
        ) : null}
        <Button fullWidth size="lg" icon="check" loading={confirming} disabled={willAdd === 0} onPress={confirm}>
          {willAdd === 0 ? "Nothing to add yet" : `Add ${willAdd} ${willAdd === 1 ? "book" : "books"} to my library`}
        </Button>
        <Text variant="bodySm" color="muted" align="center" style={{ marginTop: 8 }}>
          {scan.source === "photos" ? "Books already on your shelf are skipped. Your photos are deleted afterwards." : "Books already on your shelf are skipped."}
        </Text>
      </Card>

      <View style={{ alignItems: "center", marginTop: 16 }}>
        <Button variant="ghost" size="sm" icon="trash" onPress={() => setAskingDelete(true)}>
          Delete this scan
        </Button>
      </View>

      <ItemEditor scanId={scan.id} item={editing} onClose={() => setEditing(null)} onChange={replaceItem} />
      {deleteDialog}
    </Screen>
  );
}

// --- The live meter under the progress line --------------------------------------------------

function ScanMeterRow({ meter, startedAt }: { meter: ScanMeter | null; startedAt: string | null }) {
  const t = useTheme();
  // The context figure is the size of the conversation the model is reading right now; it
  // grows with each close-up and is what caching keeps affordable. Each poll brings a new
  // value and the counter glides to it over one fixed beat.
  const context = useAnimatedNumber(meter?.context_tokens ?? 0);
  const closeUps = meter?.crop_calls ?? 0;
  const now = useNow();
  const elapsed = startedAt ? Math.max(0, Math.floor((now - Date.parse(startedAt)) / 1000)) : null;
  // Tabular digits keep the figures from jiggling sideways as they tick.
  const figure: TextStyle = { fontFamily: t.font("mono", "medium"), fontVariant: ["tabular-nums"], opacity: 0.9 };
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 16, marginTop: 10 }} accessibilityLiveRegion="polite">
      <Text variant="bodySm" color="onBrand" style={figure}>{`${formatThousands(context)} tokens`}</Text>
      {closeUps ? <Text variant="bodySm" color="onBrand" style={figure}>{`${closeUps} close-ups`}</Text> : null}
      {elapsed !== null ? <Text variant="bodySm" color="onBrand" style={figure}>{formatClock(elapsed)}</Text> : null}
    </View>
  );
}

// --- Editing one book -------------------------------------------------------------------------

function ItemEditor({ scanId, item, onClose, onChange }: { scanId: string; item: ScanItem | null; onClose: () => void; onChange: (item: ScanItem) => void }) {
  const [title, setTitle] = useState("");
  const [authors, setAuthors] = useState("");
  const [busy, setBusy] = useState<"search" | "choose" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { height } = useWindowDimensions();

  // Fresh fields whenever a different book is opened.
  useEffect(() => {
    setTitle(item?.title ?? "");
    setAuthors(item?.authors.join(", ") ?? "");
    setError(null);
  }, [item?.id, item?.title, item?.authors]);

  if (!item) return null;

  const edited = title.trim() !== item.title || authors !== item.authors.join(", ");

  async function run(kind: "search" | "choose", body: Parameters<typeof updateScanItem>[2]) {
    setBusy(kind);
    setError(null);
    try {
      onChange(await updateScanItem(scanId, item!.id, body));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Dialog open title="Fix this book" description={item.raw_text ? `Read off the shelf as “${item.raw_text}”` : undefined} onClose={onClose} actions={<Button variant="ghost" onPress={onClose}>Done</Button>}>
      {/* The candidate list can be long; the panel itself does not scroll. */}
      <ScrollView style={{ maxHeight: height * 0.6 }} keyboardShouldPersistTaps="handled">
      <View style={{ gap: 12, marginBottom: 12 }}>
        <Input label="Title" value={title} onChangeText={setTitle} autoCapitalize="words" />
        <Input label="Author(s)" hint="Separate several with commas" value={authors} onChangeText={setAuthors} autoCapitalize="words" />
        <Button icon="search" variant={edited ? "primary" : "outline"} disabled={!title.trim() || busy !== null} loading={busy === "search"} onPress={() => run("search", { title: title.trim(), authors: authors.split(",").map((a) => a.trim()).filter(Boolean) })}>
          Search Open Library again
        </Button>
        {error ? <Text color="danger">{error}</Text> : null}
      </View>

      <Text variant="label" style={{ marginBottom: 6 }}>
        {item.candidates.length ? "Which edition is it?" : "No matches on Open Library"}
      </Text>
      <View style={{ gap: 8, marginBottom: 8 }}>
        {item.candidates.map((candidate) => {
          const selected = candidate.open_library_key === item.selected_key;
          return (
            <Card key={candidate.open_library_key} padding={10} variant={selected ? "outline" : "default"} interactive onPress={() => run("choose", { choose: true, selected_key: candidate.open_library_key })} accessibilityLabel={`Choose ${candidate.book_name}`}>
              <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                <BookCover size="xs" title={candidate.book_name} author={candidate.authors[0]} src={candidate.cover_url ?? undefined} />
                <View style={{ flex: 1 }}>
                  <Text variant="label" numberOfLines={2}>
                    {candidate.book_name}
                  </Text>
                  <Text variant="bodySm" color="muted" numberOfLines={1}>
                    {candidate.authors.join(", ") || "Unknown author"}
                    {candidate.first_publish_year ? ` · ${candidate.first_publish_year}` : ""}
                  </Text>
                </View>
                {selected ? <Badge tone="moss" icon="check">Chosen</Badge> : candidate.score != null ? <Badge tone="neutral">{`${candidate.score}% fit`}</Badge> : null}
              </View>
            </Card>
          );
        })}
        {item.candidates.length ? (
          <Button size="sm" variant={item.selected_key === null ? "outline" : "ghost"} disabled={busy !== null} onPress={() => run("choose", { choose: true, selected_key: null })}>
            None of these
          </Button>
        ) : (
          <Text variant="bodySm" color="muted">
            Fix the title or author and search again. If it is still missing you can add it by title when you confirm.
          </Text>
        )}
      </View>
      </ScrollView>
    </Dialog>
  );
}
