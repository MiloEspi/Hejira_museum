import type { ReactNode } from "react";
import Link from "@/components/i18n/LocaleLink";

/** A sentence that can be translated whole: **strong words** and [links](address) included */
export default function Rich({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i): ReactNode => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const [, words, address] = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/) ?? [];
    if (!address) return part;
    return address.startsWith("/")
      ? <Link key={i} href={address}>{words}</Link>
      : <a key={i} href={address} target="_blank" rel="noreferrer">{words}</a>;
  });
}
