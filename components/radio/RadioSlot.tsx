import type { ReactNode } from "react";

/** A gap of the page where RadioDock lays the photo. It opens only when it is needed. */
export default function RadioSlot({ children }: { children?: ReactNode }) {
  return <div className={`radio-slot${children ? " radio-slot--open" : ""}`} aria-hidden="true">{children}</div>;
}
