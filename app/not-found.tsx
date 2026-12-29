import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Off the map" };

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "20px",
        padding: "24px",
        textAlign: "center",
        background: "var(--paper)",
        color: "var(--ink)",
      }}
    >
      <h1
        style={{
          fontFamily: "var(--font-italiana), serif",
          fontSize: "clamp(36px, 7vw, 56px)",
          fontWeight: 400,
          letterSpacing: "0.06em",
          lineHeight: 1.1,
        }}
      >
        This road isn&rsquo;t on the map
      </h1>
      <Link
        href="/the-map"
        style={{
          fontFamily: "var(--font-courier-prime), monospace",
          fontSize: "14px",
          color: "var(--ink-soft)",
          textDecoration: "underline",
          textUnderlineOffset: "4px",
        }}
      >
        Back to the map
      </Link>
    </main>
  );
}
