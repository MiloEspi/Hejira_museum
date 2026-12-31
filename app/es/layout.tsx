import type { Metadata } from "next";
import SpanishTexts from "@/components/i18n/SpanishTexts";
import { shareWith } from "@/lib/share";

export const metadata: Metadata = {
  ...shareWith("hejira-museum", "Un mapa pintado de América del Norte, con una pequeña figura para cada una de las nueve canciones de Hejira", "es"),
  title: {
    // absolute: with default, the layout above would add its own "— Hejira"
    absolute: "Hejira — Huir con honor",
    template: "%s — Hejira",
  },
  description:
    "Un museo interactivo dedicado a Hejira (1976), de Joni Mitchell. Nueve canciones, tres viajes y un mapa para seguir a una mujer en movimiento.",
};

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="es" style={{ display: "contents" }}>
      <SpanishTexts>{children}</SpanishTexts>
    </div>
  );
}
