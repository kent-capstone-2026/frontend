import { useRef, useState, type ReactNode } from "react";

export function FavouritesCarousel({ children, onScroll }: { children: ReactNode; itemWidth: number; onScroll?: () => void }) {
  const start = useRef<{ x: number; scroll: number } | null>(null);
  const moved = useRef(false);
  const [dragging, setDragging] = useState(false);
  return (
    <div
      className="favourites-carousel"
      role="region"
      aria-label="Pinned favourites"
      tabIndex={0}
      onScroll={(event) => { if (event.currentTarget.scrollLeft > 12) onScroll?.(); }}
      onDragStart={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        moved.current = false;
        start.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft };
      }}
      onPointerMove={(event) => {
        if (!start.current) return;
        if (Math.abs(event.clientX - start.current.x) < 6 && !moved.current) return;
        moved.current = true;
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.scrollLeft = start.current.scroll - (event.clientX - start.current.x);
      }}
      onClickCapture={(event) => { if (moved.current) { event.preventDefault(); event.stopPropagation(); } }}
      onPointerUp={() => { start.current = null; setDragging(false); }}
      onPointerCancel={() => { start.current = null; setDragging(false); }}
      onLostPointerCapture={() => { start.current = null; setDragging(false); }}
      style={{ display: "flex", gap: 12, overflowX: "auto", width: "100%", paddingBottom: 8, cursor: dragging ? "grabbing" : "grab", userSelect: "none", scrollbarWidth: "thin" }}
    >
      {children}
    </div>
  );
}
