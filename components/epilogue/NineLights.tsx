"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "@/components/i18n/LocaleLink";
import { useT } from "@/components/i18n/hooks";
import type { Light } from "@/lib/epilogue";

/**
 * The Earth at night. Each song lights one place, and says what is there now.
 * When all nine are lit, the cities can be turned off, and only the songs are left.
 */
export default function NineLights({ lights }: { lights: Light[] }) {
  const t = useT();
  const [current, setCurrent] = useState<string | null>(null);
  const [lit, setLit] = useState<ReadonlySet<string>>(new Set());
  const [citiesOff, setCitiesOff] = useState(false);

  const light = (slug: string) => {
    setCurrent(slug);
    setLit((before) => new Set(before).add(slug));
  };
  const next = lights.find((l) => !lit.has(l.slug));
  const act = () => {
    if (next) return light(next.slug);
    // In the dark the last line takes the place of the last song
    setCurrent(citiesOff ? lights[lights.length - 1].slug : null);
    setCitiesOff(!citiesOff);
  };
  
  const status = citiesOff
    ? t("The cities are off.")
    : !next
      ? t("All nine are lit.")
      : lit.size === 0
        ? t("Nine songs, nine places. Choose one.")
        : t("{n} of {total} lit", { n: lit.size, total: lights.length });

  return (
    <div className="lights" data-cities={citiesOff ? "off" : "on"}>
      <div className="lights__globe">
        <div className="lights__picture lights__picture--wide">
          <Image src="/photos/epilogue/night-wide.webp" fill sizes="100vw" alt={t("North America at night from space: the cities are bright dots and webs, and the rest is black")} className="lights__cities" />
          <Image src="/photos/epilogue/dark-wide.webp" fill sizes="100vw" alt="" className="lights__dark" />
        </div>
        <div className="lights__picture lights__picture--tall">
          <Image src="/photos/epilogue/night-tall.webp" fill sizes="100vw" alt={t("North America at night from space: the cities are bright dots and webs, and the rest is black")} className="lights__cities" />
          <Image src="/photos/epilogue/dark-tall.webp" fill sizes="100vw" alt="" className="lights__dark" />
        </div>
        {/* For fingers and mice. The keyboard has the same nine switches below. */}
        {lights.map((l, i) => (
          <button
            key={l.slug}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="lights__spot"
            data-lit={lit.has(l.slug)}
            data-current={current === l.slug}
            style={{ "--xw": `${l.wide[0]}%`, "--yw": `${l.wide[1]}%`, "--xt": `${l.tall[0]}%`, "--yt": `${l.tall[1]}%` } as CSSProperties}
            // Without this the focus would go to a button that screen readers can’t see
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => light(l.slug)}
          >
            <span>{i + 1}</span>
          </button>
        ))}
      </div>

      <div className="lights__desk">
        <div>
          <p className="lights__status" role="status">{status}</p>
          <ol className="lights__switches">
            {lights.map((l, i) => (
              <li key={l.slug}>
                <button
                  type="button"
                  className="lights__switch"
                  data-lit={lit.has(l.slug)}
                  aria-pressed={current === l.slug}
                  onClick={() => light(l.slug)}
                >
                  <span className="lights__number" aria-hidden="true">{i + 1}</span>
                  {l.song}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="lights__panel" aria-live="polite">
          {/* All nine are in the page from the start, for readers without JavaScript */}
          {lights.map((l) => (
            <article key={l.slug} className="lights__place" hidden={current !== l.slug}>
              <p className="lights__where">{l.place}</p>
              <h3>{l.title}</h3>
              <p>{l.text}</p>
              <Link href={`/song/${l.slug}`}>{t("Back to “{title}”", { title: l.song })}</Link>
            </article>
          ))}
          {lit.size === 0 && (
            <p className="lights__hint">{t("Touch a number on the picture, or a song in the list. Its light comes on, and you can read what is there now.")}</p>
          )}
          {citiesOff && !current && (
            <p className="lights__end">{t("Now there are only nine lights. She isn’t at any of them. She had already left.")}</p>
          )}
          {/* One button for both jobs, so that the keyboard doesn’t lose its place after the ninth light */}
          <button type="button" className="lights__action" onClick={act}>
            {next ? (lit.size === 0 ? t("Light the first one") : t("Light the next one")) : citiesOff ? t("Turn the cities on") : t("Turn off the cities")}
          </button>
        </div>
      </div>
    </div>
  );
}
