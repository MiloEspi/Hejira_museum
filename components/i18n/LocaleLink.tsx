"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { pathIn } from "@/lib/i18n";
import { useLocale } from "./hooks";

/** A link that stays in the language of the page. Write the English address. */
export default function LocaleLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link href={pathIn(useLocale(), href)} {...rest} />;
}
