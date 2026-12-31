"use client";

import { createContext, useContext } from "react";
import { usePathname } from "next/navigation";
import { localeOf, translateIn } from "@/lib/i18n";
import { sayInEnglish, type Say } from "@/lib/say";

/** The language of the page, from its address */
export const useLocale = () => localeOf(usePathname());

/** For buttons and headings: t("Next") */
export const useT = () => translateIn(useLocale());

export const SayContext = createContext<Say>(sayInEnglish);

/** For the data in lib: say(PHOTOS.crow) */
export const useSay = () => useContext(SayContext);
