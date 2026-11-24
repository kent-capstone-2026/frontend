/**
 * Getting a shelf photo from the camera or the photo library and making it ready to upload:
 * EXIF rotation applied, long edge capped, re-encoded as JPEG. The server keeps a copy at
 * up to 4096px for close-up crops and shows the model a 2576px version, so sending more
 * pixels than that is wasted upload time.
 */
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

import type { UploadPhoto } from "@/api";

export const MAX_EDGE = 4096;
export const MAX_PHOTOS = 6;

export type ShelfPhoto = UploadPhoto & { width: number; height: number };

export class CameraPermissionError extends Error {}

async function prepare(asset: ImagePicker.ImagePickerAsset, maxEdge = MAX_EDGE): Promise<ShelfPhoto> {
  const context = ImageManipulator.manipulate(asset.uri);
  const longEdge = Math.max(asset.width ?? 0, asset.height ?? 0);
  if (longEdge > maxEdge) {
    const scale = maxEdge / longEdge;
    context.resize({ width: Math.round(asset.width * scale), height: Math.round(asset.height * scale) });
  }
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.88 });
  return { uri: saved.uri, width: saved.width, height: saved.height, name: `shelf-${Date.now()}.jpg`, type: "image/jpeg" };
}

/** Open the camera. Resolves to null when the user backs out. */
export async function takePhoto(): Promise<ShelfPhoto | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) throw new CameraPermissionError("Bookbinding needs camera access to photograph your shelf. You can allow it in Settings.");
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 1, exif: false });
  if (result.canceled || result.assets.length === 0) return null;
  return prepare(result.assets[0]);
}

/** Pick existing photos, up to `limit`, at most `maxEdge` pixels on the long side. Resolves
 * to an empty list when the user backs out. */
export async function choosePhotos(limit: number, maxEdge = MAX_EDGE): Promise<ShelfPhoto[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 1,
    exif: false,
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
  });
  if (result.canceled) return [];
  return Promise.all(result.assets.slice(0, limit).map((asset) => prepare(asset, maxEdge)));
}
