import { useTheme } from "@/ui";

export function ZoomSlider({ value, onChange, disabled }: { value: number; onChange: (value: number) => void; disabled: boolean }) {
  const t = useTheme();
  return (
    <input
      type="range"
      aria-label="Photo zoom"
      min={1}
      max={4}
      step={0.01}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.currentTarget.value))}
      onMouseDown={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
      style={{ width: "100%", height: 44, margin: 0, accentColor: t.palette.moss[600], cursor: "pointer", touchAction: "none" }}
    />
  );
}
