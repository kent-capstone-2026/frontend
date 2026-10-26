/**
 * Scan a shelf: take or choose photos of a bookshelf, then upload them. The scan itself
 * runs on the server; the next screen (/scan/[id]) follows it and shows the review.
 */
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Platform, View } from "react-native";

import { createScan } from "@/api";
import { choosePhotos, MAX_PHOTOS, takePhoto, type ShelfPhoto } from "@/scan/photos";
import { Button, Card, IconButton, Screen, Text, useTheme } from "@/ui";

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

const TIPS = [
  "Fill the frame with one shelf at a time; several photos are fine.",
  "Hold the phone level and square to the shelf so spines are upright.",
  "Avoid glare and shadows across the spines; more light is better.",
  "Pull out anything leaning or hidden if you want it read.",
];

export default function ScanScreen() {
  const t = useTheme();
  const router = useRouter();
  const [photos, setPhotos] = useState<ShelfPhoto[]>([]);
  const [busy, setBusy] = useState<"camera" | "library" | "upload" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const room = MAX_PHOTOS - photos.length;

  async function add(pick: () => Promise<ShelfPhoto[]>, kind: "camera" | "library") {
    setError(null);
    setBusy(kind);
    try {
      const picked = await pick();
      if (picked.length) setPhotos((current) => [...current, ...picked].slice(0, MAX_PHOTOS));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function upload() {
    setError(null);
    setBusy("upload");
    try {
      const scan = await createScan(photos);
      router.replace(`/scan/${scan.id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(null);
    }
  }

  return (
    <Screen keyboard>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <IconButton icon="arrow-left" label="Back" variant="ghost" onPress={() => (router.canGoBack() ? router.back() : router.replace("/library"))} />
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow">Add books</Text>
          <Text variant="h1">Scan a shelf</Text>
        </View>
      </View>

      <Card variant="sunken" style={{ marginBottom: 16 }}>
        <Text variant="label" style={{ marginBottom: 6 }}>
          For the best read
        </Text>
        {TIPS.map((tip) => (
          <Text key={tip} variant="bodySm" color="muted">
            {"•"} {tip}
          </Text>
        ))}
      </Card>

      {photos.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
          {photos.map((photo, index) => (
            <View key={photo.uri} style={{ width: 104 }}>
              <Image source={{ uri: photo.uri }} style={{ width: 104, height: 138, borderRadius: t.radius.md, backgroundColor: t.colors.surface.sunken }} contentFit="cover" accessibilityLabel={`Photo ${index + 1}`} />
              <IconButton icon="x" label={`Remove photo ${index + 1}`} size="sm" variant="outline" style={{ position: "absolute", top: -8, right: -8 }} onPress={() => setPhotos((current) => current.filter((p) => p !== photo))} />
            </View>
          ))}
        </View>
      ) : null}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
        <Button icon="camera" variant={photos.length ? "outline" : "primary"} loading={busy === "camera"} disabled={busy !== null || room <= 0} onPress={() => add(async () => { const one = await takePhoto(); return one ? [one] : []; }, "camera")}>
          {Platform.OS === "web" ? "Take or pick a photo" : "Take photo"}
        </Button>
        {Platform.OS === "web" ? null : (
          <Button icon="images" variant="outline" loading={busy === "library"} disabled={busy !== null || room <= 0} onPress={() => add(() => choosePhotos(room), "library")}>
            Choose from library
          </Button>
        )}
      </View>

      {error ? (
        <Text color="danger" style={{ marginBottom: 12 }}>
          {error}
        </Text>
      ) : null}

      <Button fullWidth size="lg" icon="scan-line" loading={busy === "upload"} disabled={photos.length === 0 || busy !== null} onPress={upload}>
        {photos.length <= 1 ? "Scan this shelf" : `Scan ${photos.length} photos`}
      </Button>
      <Text variant="bodySm" color="subtle" align="center" style={{ marginTop: 10 }}>
        Up to {MAX_PHOTOS} photos per scan. Photos are deleted once you have reviewed the books.
      </Text>
    </Screen>
  );
}
