/**
 * Add books from photos: either a bookshelf (read by the server's vision model, followed on
 * /scan/[id]) or the barcodes on the backs of books (decoded with pyzbar during the upload).
 * Both end on /scan/[id], where the books found are reviewed and confirmed.
 */
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Platform, View } from "react-native";

import { createBarcodeScan, createScan } from "@/api";
import { choosePhotos, MAX_PHOTOS, takePhoto, type ShelfPhoto } from "@/scan/photos";
import { Button, Card, IconButton, Screen, Tabs, Text, useTheme } from "@/ui";

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

const SHELF_TIPS = [
  "Fill the frame with one shelf at a time; several photos are fine.",
  "Hold the phone level and square to the shelf so spines are upright.",
  "Avoid glare and shadows across the spines; more light is better.",
  "Pull out anything leaning or hidden if you want it read.",
];

const BARCODE_TIPS = [
  "Photograph the barcode on the back cover; it is the one above the ISBN number.",
  "Get close so the bars fill much of the frame, and keep them straight and in focus.",
  "Several barcodes in one photo are fine if each is sharp and readable.",
  "Avoid glare on glossy covers; tilt the book slightly if the bars shine.",
];

export default function ScanScreen() {
  const t = useTheme();
  const router = useRouter();
  const [photos, setPhotos] = useState<ShelfPhoto[]>([]);
  const [busy, setBusy] = useState<"camera" | "library" | "upload" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanType, setScanType] = useState("s"); // "s" for shelf scan, "b" for barcode scan

  const room = MAX_PHOTOS - photos.length;
  const barcodes = scanType === "b";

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
      // Shelf scans are read by a worker and followed on the next screen; barcode scans are
      // decoded during the request, so the review is ready straight away.
      const scan = scanType === "b" ? await createBarcodeScan(photos) : await createScan(photos);
      router.replace(`/scan/${scan.id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(null);
    }
  }

  return (
    <Screen keyboard>
      {/* Add the Tabs section here */}
      <View style={{ marginBottom: 16 }}>
        <Tabs
          variant="underline"
          fullWidth
          value={scanType}
          onChange={setScanType}
          items={[
            { value: "s", label: "Scan a Shelf"},
            { value: "b", label: "Scan Barcodes"},
          ]}
        />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <IconButton icon="arrow-left" label="Back" variant="ghost" onPress={() => (router.canGoBack() ? router.back() : router.replace("/library"))} />
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow">Add books</Text>
          <Text variant="h1">{barcodes ? "Scan barcodes" : "Scan a shelf"}</Text>
        </View>
      </View>

      <Card variant="sunken" style={{ marginBottom: 16 }}>
        <Text variant="label" style={{ marginBottom: 6 }}>
          {barcodes ? "For a clean read" : "For the best read"}
        </Text>
        {(barcodes ? BARCODE_TIPS : SHELF_TIPS).map((tip) => (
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

      <Button fullWidth size="lg" icon={barcodes ? "scan-barcode" : "scan-line"} loading={busy === "upload"} disabled={photos.length === 0 || busy !== null} onPress={upload}>
        {barcodes ? (photos.length <= 1 ? "Read this barcode" : `Read barcodes in ${photos.length} photos`) : photos.length <= 1 ? "Scan this shelf" : `Scan ${photos.length} photos`}
      </Button>
      <Text variant="bodySm" color="subtle" align="center" style={{ marginTop: 10 }}>
        {barcodes
          ? `Up to ${MAX_PHOTOS} photos per scan. You'll check the books it finds before anything is added.`
          : `Up to ${MAX_PHOTOS} photos per scan. Photos are deleted once you have reviewed the books.`}
      </Text>
    </Screen>
  );
}
