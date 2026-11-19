import type { ReactNode } from "react";

export function WheelZoom({ children }: { children: ReactNode; value: number; disabled: boolean; onChange: (value: number) => void }) {
  return <>{children}</>;
}
