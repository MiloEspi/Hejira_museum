"use client";

import type { ReactNode } from "react";
import { SayContext } from "@/components/i18n/hooks";
import { sayMap } from "@/lib/es/map";

/** Only the map in Spanish downloads the stories of its stops */
export default function SpanishMapTexts({ children }: { children: ReactNode }) {
  return <SayContext.Provider value={sayMap}>{children}</SayContext.Provider>;
}
