import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { ImagePickerAsset } from "expo-image-picker";
import { useRef, useState } from "react";
import { View, type GestureResponderEvent } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { WheelZoom } from "./WheelZoom";
import { ZoomSlider } from "./ZoomSlider";

import { Button, Dialog, IconButton, Text, useTheme } from "@/ui";

const SIZE = 260;
const PREVIEW = 260;

export function CropPhoto({ photo, onCancel, onApply }: { photo: ImagePickerAsset; onCancel: () => void; onApply: (uri: string) => void }) {
  const t = useTheme();
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const drag = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 });
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const scale = Math.max(PREVIEW / photo.width, PREVIEW / photo.height) * zoom;
  const width = photo.width * scale;
  const height = photo.height * scale;
  const x = Math.max(-(width - SIZE) / 2, Math.min((width - SIZE) / 2, offset.x));
  const y = Math.max(-(height - SIZE) / 2, Math.min((height - SIZE) / 2, offset.y));

  function startGesture(event: GestureResponderEvent) {
    const touches = event.nativeEvent.touches;
    if (touches.length >= 2) {
      pinch.current = { distance: Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY), zoom };
      setOffset({ x, y });
    } else {
      pinch.current = null;
      const point = touches[0] ?? event.nativeEvent;
      drag.current = { x: point.pageX, y: point.pageY, offsetX: x, offsetY: y };
    }
  }

  function moveGesture(event: GestureResponderEvent) {
    const touches = event.nativeEvent.touches;
    if (touches.length >= 2) {
      if (!pinch.current) { startGesture(event); return; }
      const distance = Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY);
      if (pinch.current.distance > 0) setZoom(Math.max(1, Math.min(4, pinch.current.zoom * distance / pinch.current.distance)));
      return;
    }
    if (pinch.current) { startGesture(event); return; }
    const point = touches[0] ?? event.nativeEvent;
    setOffset({
      x: Math.max(-(width - SIZE) / 2, Math.min((width - SIZE) / 2, drag.current.offsetX + point.pageX - drag.current.x)),
      y: Math.max(-(height - SIZE) / 2, Math.min((height - SIZE) / 2, drag.current.offsetY + point.pageY - drag.current.y)),
    });
  }

  async function apply() {
    setSaving(true);
    setError(null);
    try {
      const side = Math.min(photo.width, photo.height, SIZE / scale);
      const crop = ImageManipulator.manipulate(photo.uri).crop({
        originX: Math.max(0, Math.min(photo.width - side, ((width - SIZE) / 2 - x) / scale)),
        originY: Math.max(0, Math.min(photo.height - side, ((height - SIZE) / 2 - y) / scale)),
        width: side,
        height: side,
      }).resize({ width: 512, height: 512 });
      const image = await crop.renderAsync();
      for (const compress of [0.85, 0.7, 0.55, 0.4]) {
        const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress, base64: true });
        if (saved.base64 && saved.base64.length * 3 / 4 <= 256 * 1024) {
          onApply(saved.uri);
          return;
        }
      }
      setError("Could not compress this photo. Try a different image.");
    } catch {
      setError("Could not crop this photo. Try a different image.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open title="Crop profile photo" description="Drag your photo to position it. Scroll or pinch to zoom. Only the circle will be used." onClose={saving ? undefined : onCancel} actions={<><Button variant="outline" disabled={saving} onPress={onCancel}>Cancel</Button><Button loading={saving} onPress={apply}>Use photo</Button></>}>
      <WheelZoom value={zoom} disabled={saving} onChange={(value) => { setOffset({ x, y }); setZoom(value); }}>
      <View
        accessibilityLabel="Profile photo crop preview"
        onStartShouldSetResponder={() => !saving}
        onResponderTerminationRequest={() => false}
        onResponderGrant={startGesture}
        onResponderStart={startGesture}
        onResponderMove={moveGesture}
        onResponderEnd={startGesture}
        onResponderTerminate={() => { pinch.current = null; }}
        style={{ width: PREVIEW, height: PREVIEW, alignSelf: "center", overflow: "hidden", borderRadius: t.radius.md, backgroundColor: t.colors.surface.sunken, cursor: saving ? "auto" : "pointer" }}
      >
        <Image pointerEvents="none" source={{ uri: photo.uri }} contentFit="fill" style={{ position: "absolute", width, height, left: (PREVIEW - width) / 2 + x, top: (PREVIEW - height) / 2 + y }} />
        <Svg pointerEvents="none" width={PREVIEW} height={PREVIEW} style={{ position: "absolute", left: 0, top: 0 }}>
          <Path d={`M0 0H${PREVIEW}V${PREVIEW}H0Z M${PREVIEW / 2 - SIZE / 2} ${PREVIEW / 2}a${SIZE / 2} ${SIZE / 2} 0 1 0 ${SIZE} 0a${SIZE / 2} ${SIZE / 2} 0 1 0 -${SIZE} 0`} fill="rgba(0,0,0,0.35)" fillRule="evenodd" />
          <Circle cx={PREVIEW / 2} cy={PREVIEW / 2} r={SIZE / 2} fill="none" stroke={t.palette.paper[50]} strokeWidth={2} />
        </Svg>
      </View>
      </WheelZoom>
      <ZoomSlider value={zoom} disabled={saving} onChange={(value) => { setOffset({ x, y }); setZoom(value); }} />
      <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <IconButton icon="minus" label="Zoom out" disabled={saving || zoom <= 1} onPress={() => { setOffset({ x, y }); setZoom(Math.max(1, zoom - 0.25)); }} />
        <Text accessibilityLiveRegion="polite">{Math.round(zoom * 100)}%</Text>
        <IconButton icon="plus" label="Zoom in" disabled={saving || zoom >= 4} onPress={() => { setOffset({ x, y }); setZoom(Math.min(4, zoom + 0.25)); }} />
      </View>
      {error ? <Text color="danger">{error}</Text> : null}
    </Dialog>
  );
}
