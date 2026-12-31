import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/i18n/LocaleLink";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import Prose from "@/components/shared/Prose";
import Rich from "@/components/shared/Rich";
import EmptySkateboard from "@/components/epilogue/EmptySkateboard";
import NineLights from "@/components/epilogue/NineLights";
import { DRIVE_HOME, ENDINGS, EPILOGUE_PHOTOS, JONI, LIGHTS, RECORD_NOW, RECORD_THEN, SOURCES, type EpilogueSection } from "@/lib/epilogue";
import type { Photo } from "@/lib/photos";
import { sayIn } from "@/lib/es";
import { sayEpilogue } from "@/lib/es/epilogue";
import { alternatesFor, translateIn, type Locale } from "@/lib/i18n";
import { shareWith } from "@/lib/share";
import "@/styles/epilogue.css";

export function epilogueMetadata(locale: Locale): Metadata {
  const say = sayIn(locale, sayEpilogue);
  return {
    title: translateIn(locale)("What happened next"),
    description: say("After the last song on Hejira: the drive home, the record that came out in November 1976, what became of Sam Shepard, Furry Lewis, Jaco Pastorius and the others, and Joni Mitchell today."),
    alternates: alternatesFor(locale, "/refuge-of-the-roads"),
    ...shareWith("what-happened-next", say("A small white car on a winding road at night, under an enormous Earth"), locale),
  };
}

function Paragraphs({ texts }: { texts: string[] }) {
  return texts.map((text) => <p key={text}><Prose text={text} /></p>);
}

function Picture({ photo, sizes = "(max-width: 900px) 92vw, 460px" }: { photo: Photo; sizes?: string }) {
  return (
    <figure className="snapshot">
      <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes={sizes} />
      <figcaption>
        {photo.caption}{" "}
        <a href={photo.creditUrl} target="_blank" rel="noreferrer">{photo.credit}</a>
      </figcaption>
    </figure>
  );
}

function Chapter({ section, children }: { section: EpilogueSection; children?: React.ReactNode }) {
  return (
    <section className="epilogue__chapter">
      <Picture photo={section.photo} />
      <div className="epilogue__text">
        <p className="epilogue__date">{section.date}</p>
        <h2>{section.title}</h2>
        <Paragraphs texts={section.paragraphs} />
        {children}
      </div>
    </section>
  );
}

const NASA = { credit: "NASA Earth Observatory, Joshua Stevens and Miguel Román. Public domain" };

/** The closing page of the museum: what happened to everybody after the last song. */
export default function EpilogueRoute({ locale }: { locale: Locale }) {
  const t = translateIn(locale);
  const say = sayIn(locale, sayEpilogue);
  const { truck, joniPortrait, joniStage, joniFriends } = say(EPILOGUE_PHOTOS);
  const now = say(RECORD_NOW);
  const joni = say(JONI);

  return (
    <main className="epilogue">
      <header className="epilogue__hero">
        <Image src={truck.src} fill priority sizes="100vw" alt={truck.alt} />
        <nav className="epilogue__nav">
          <Link href="/the-map" className="epilogue__back">← {t("The map")}</Link>
          <LanguageSwitch />
        </nav>
        <div>
          <p className="epilogue__date">{t("After the last song")}</p>
          <h1>{t("What happened next")}</h1>
          <p className="epilogue__lead">{say("The record ends at a gas station, somewhere on the road, with most of the way home still to go. This is what happened to everybody after that.")}</p>
        </div>
        <p className="epilogue__hero-credit">
          {truck.caption}{" "}
          <a href={truck.creditUrl} target="_blank" rel="noreferrer">{truck.credit}</a>
        </p>
      </header>

      <Chapter section={say(DRIVE_HOME)} />
      <Chapter section={say(RECORD_THEN)}>
        <h3>{now.title}</h3>
        <Paragraphs texts={now.paragraphs} />
      </Chapter>

      <section className="epilogue__people" aria-labelledby="people">
        <header>
          <h2 id="people">{say("What became of them")}</h2>
          <p className="epilogue__lead">{say("Eight people from the songs, in the order you met them. These are only the endings. The stories are on their own pages.")}</p>
        </header>
        <div className="epilogue__endings">
          {say(ENDINGS).map((e) => (
            <article key={e.slug} className="ending">
              {e.photo ? (
                <Picture photo={e.photo} sizes="(max-width: 900px) 92vw, 500px" />
              ) : (
                <figure className="snapshot">
                  <EmptySkateboard label={say("A yellow skateboard rolling by itself along an empty sidewalk, with a long evening shadow")} />
                  <figcaption>{say("There is no picture of him. This is his skateboard, going on without him.")}</figcaption>
                </figure>
              )}
              <p className="epilogue__date">{e.name} · {e.years}</p>
              <h3>{e.title}</h3>
              <Paragraphs texts={e.paragraphs} />
              <Link href={`/song/${e.slug}`} className="ending__link">{t("Back to “{title}”", { title: e.song })}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="epilogue__joni" aria-labelledby="joni">
        <div className="epilogue__chapter">
          <Picture photo={joniPortrait} />
          <div className="epilogue__text">
            <p className="epilogue__date">{joni.date}</p>
            <h2 id="joni">{joni.title}</h2>
            <p className="epilogue__lead">{joni.lead}</p>
            <Paragraphs texts={joni.before} />
          </div>
        </div>
        <div className="epilogue__chapter">
          <div className="epilogue__stack">
            <Picture photo={joniFriends} />
            <Picture photo={joniStage} />
          </div>
          <div className="epilogue__text">
            <Paragraphs texts={joni.after} />
            <Link href={`/song/${joni.slug}`} className="ending__link">{t("Back to “{title}”", { title: joni.song })}</Link>
          </div>
        </div>
      </section>

      <section className="epilogue__night" aria-labelledby="night">
        <header>
          <h2 id="night">{say("The other picture of the Earth")}</h2>
          <p>{say("In the last song there’s a photograph on the wall of a gas station: the whole Earth, by day, from a very long way off. She looks for the cities and the roads, and she looks for herself. She can’t find any of it.")}</p>
          <p>{say("This is the picture from the night side. Here the cities are the only thing you can see. The nine songs are down there among them.")}</p>
        </header>
        <NineLights lights={say(LIGHTS)} />
        <noscript>
          <style>{".lights__place[hidden] { display: block; } .lights__hint { display: none; }"}</style>
        </noscript>
        <p className="epilogue__night-credit">
          {say("Night lights:")}{" "}
          <a href="https://visibleearth.nasa.gov/images/144898/earth-at-night-black-marble-2016-color-maps" target="_blank" rel="noreferrer">{say(NASA).credit}</a>.{" "}
          {say("We put the map on a globe, and looked at it from above the Gulf of Mexico.")}
        </p>
      </section>

      <footer className="epilogue__out">
        <p className="epilogue__goodbye">{say("She isn’t hard to find now. She is painting.")}</p>
        <nav aria-label={say("Where to go now")}>
          <Link href="/the-map">{t("Back to the map")}</Link>
          <Link href="/song/coyote">{say("Start again with “Coyote”")}</Link>
        </nav>
        <p className="epilogue__last">{say("Drive carefully. If a truck flashes its lights at you, slow down.")}</p>
      </footer>

      <section className="epilogue__sources" aria-labelledby="sources">
        <h2 id="sources">{say("Sources")}</h2>
        <p><Rich text={say("Checked in December 2026. Every picture on this site is listed in [Credits and sources](/credits).")} /></p>
        <div>
          {SOURCES.map((group) => (
            <div key={group.title}>
              <h3>{say(group.title)}</h3>
              <ul>
                {group.items.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
