import Link from "@/components/i18n/LocaleLink";
import { translateIn, type Locale } from "@/lib/i18n";

/** The 404 */
export default function OffTheMap({ locale }: { locale: Locale }) {
  const t = translateIn(locale);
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
        {t("This road isn’t on the map")}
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
        {t("Back to the map")}
      </Link>
    </main>
  );
}
