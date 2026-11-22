/**
 * Setting how far through a book you are, by hand: a few quick percentages or a typed one.
 * Saving a percentage also moves the book to the matching shelf (the server decides which).
 * For an audiobook imported from Audible, your own number wins until you hand it back.
 */
import { useEffect, useState } from "react";
import { TextInput, View } from "react-native";

import type { LibraryItem } from "@/api";
import { Button, ProgressBar, Tag, Text, useTheme } from "@/ui";

import { progressOf } from "./shelves";

const QUICK = [10, 25, 50, 75, 90];

export function ProgressEditor({ entry, busy, onSet }: { entry: LibraryItem; busy: boolean; onSet: (percent: number | null) => void }) {
  const t = useTheme();
  const [draft, setDraft] = useState(entry.progress_percent?.toString() ?? "");
  useEffect(() => setDraft(entry.progress_percent?.toString() ?? ""), [entry.progress_percent]);

  const typed = draft === "" ? null : Number(draft);
  const valid = typed !== null && typed >= 0 && typed <= 100;
  const source =
    entry.progress_source === "audible" ? "From Audible"
    : entry.progress_source === "manual" && entry.progress_percent != null ? "Set by you"
    : null;

  return (
    <View style={{ gap: 9 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
        <Text variant="label">How far through?</Text>
        <Text variant="bodySm" color="muted">
          {entry.progress_percent != null ? `${entry.progress_percent}%` : "Not set"}
          {source ? ` · ${source}` : ""}
        </Text>
      </View>
      <ProgressBar value={progressOf(entry)} size="sm" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {QUICK.map((percent) => (
          <Tag key={percent} selected={entry.progress_percent === percent} onPress={() => !busy && onSet(percent)}>
            {`${percent}%`}
          </Tag>
        ))}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <TextInput
          accessibilityLabel="Percent read"
          keyboardType="number-pad"
          maxLength={3}
          value={draft}
          onChangeText={(value) => setDraft(value.replace(/[^0-9]/g, ""))}
          onSubmitEditing={() => valid && typed !== entry.progress_percent && onSet(typed)}
          placeholder="0–100"
          placeholderTextColor={t.colors.text.subtle}
          style={{ width: 84, height: 38, paddingHorizontal: 12, borderRadius: t.radius.md, backgroundColor: t.colors.surface.card, color: t.colors.text.body, fontFamily: t.font("body"), fontSize: 15 }}
        />
        <Text variant="bodySm" color="muted">%</Text>
        <Button size="sm" disabled={!valid || busy || typed === entry.progress_percent} onPress={() => onSet(typed)}>
          Save
        </Button>
        {entry.progress_source === "manual" && entry.progress_percent != null ? (
          <Button size="sm" variant="ghost" disabled={busy} onPress={() => onSet(null)}>
            {entry.digital ? "Use Audible's" : "Clear"}
          </Button>
        ) : null}
      </View>
    </View>
  );
}
