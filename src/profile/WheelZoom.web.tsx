import { useEffect, useRef, type ReactNode } from "react";

export function WheelZoom({ children, value, disabled, onChange }: { children: ReactNode; value: number; disabled: boolean; onChange: (value: number) => void }) {
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = surface.current;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (disabled) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 260 : 1);
      onChange(Math.max(1, Math.min(4, value * Math.exp(-delta * 0.002))));
    };
    element?.addEventListener("wheel", wheel, { passive: false });
    return () => element?.removeEventListener("wheel", wheel);
  }, [value, disabled, onChange]);
  return <div ref={surface} style={{ alignSelf: "center", touchAction: "none", userSelect: "none" }}>{children}</div>;
}
