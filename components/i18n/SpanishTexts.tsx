"use client";

import type { ReactNode } from "react";
import { saySpanish } from "@/lib/es/texts";
import { SayContext } from "./hooks";

/** Only the pages under /es use it, so the English ones never download the Spanish texts. */
export default function SpanishTexts({ children }: { children: ReactNode }) {
  return <SayContext.Provider value={saySpanish}>{children}</SayContext.Provider>;
}
