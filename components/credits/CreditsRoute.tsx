import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/i18n/LocaleLink";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import Rich from "@/components/shared/Rich";
import { GALLERIES, JONI_PHOTOS } from "@/lib/gallery";
import { getSongBySlug, SONGS } from "@/lib/songs-data";
import { MUSICIANS, PICTURE_COUNT, ROOMS, SONG_CREDITS, type Picture } from "./collect";
import { sayIn } from "@/lib/es";
import { sayCredits } from "@/lib/es/credits";
import { alternatesFor, translateIn, type Locale } from "@/lib/i18n";
import type { Say } from "@/lib/say";
import "@/styles/credits.css";

export function creditsMetadata(locale: Locale): Metadata {
  return {
    title: translateIn(locale)("Credits and sources"),
    description: sayIn(locale, sayCredits)("Who took the photographs, who played on the record, and where each story comes from: every credit and source of this unofficial museum of Joni Mitchell's Hejira (1976)."),
    alternates: alternatesFor(locale, "/credits"),
  };
}

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, name) => String(values[name]));

export default function CreditsRoute({ locale }: { locale: Locale }) {
  const t = translateIn(locale);
  const say = sayIn(locale, sayCredits);
  return (
    <main className="credits">
      <nav className="credits__nav">
        <Link href="/the-map">← {t("Map")}</Link>
        <LanguageSwitch />
      </nav>

      <header className="credits__header">
        <h1>{t("Credits and sources")}</h1>
        <p>
          {fill(say("This museum is full of things other people made. There are {n} pictures here from libraries, museums and strangers with good cameras, and this is where they get their names back."), { n: PICTURE_COUNT })}
        </p>
      </header>

      <section className="credits__notice" aria-labelledby="notice">
        <h2 id="notice">{say("Whose is it?")}</h2>
        <p>
          <Rich text={say("**This is an unofficial tribute.** Nobody connected with Joni Mitchell, her record company or her publishers has made it, paid for it or approved it.")} />
        </p>
        <p>
          {say("The songs, the lyrics, the recordings and the album artwork belong to their owners. All nine songs are by Joni Mitchell, © 1976 Crazy Crow Music. They are here so that they can be understood and enjoyed, and nothing here is for sale. The best thank-you is to buy the record.")}
        </p>
      </section>

      <nav className="credits__contents" aria-label={say("On this page")}>
        <a href="#record">{say("The record")}</a>
        <a href="#joni">{say("Photographs of Joni")}</a>
        <a href="#songs">{say("Song by song")}</a>
        <a href="#museum">{say("Made for this museum")}</a>
        <a href="#borrowed">{say("Tools and data")}</a>
      </nav>

      <section id="record" className="credits__section">
        <h2>{say("The people on the record")}</h2>
        <p className="credits__lead">
          {fill(say("{n} musicians in all, and never more than {max} on one song."), {
            n: MUSICIANS.length,
            max: Math.max(...SONG_CREDITS.map(({ slug }) => getSongBySlug(slug)!.personnel.length)),
          })}
        </p>
        <ul className="credits__people">
          {MUSICIANS.map(({ name, instruments, songs }) => (
            <li key={name}>
              <h3>{name}</h3>
              <p>{instruments.map(say).join(", ")}</p>
              <p className="credits__plays">
                {songs.length === SONG_CREDITS.length
                  ? say("On every song")
                  : songs.map(({ slug, title }, i) => (
                      <span key={slug}>{i > 0 && ", "}<Link href={`/song/${slug}`}>{title}</Link></span>
                    ))}
              </p>
            </li>
          ))}
        </ul>
        <p className="credits__small">
          <Rich text={say("The cover: designed by Joni Mitchell, with art direction by Glen Christensen, photographs by Norman Seeff and Joel Bernstein, and prints by Keith Williamson. From the [album credits at jonimitchell.com](https://jonimitchell.com/music/album.cfm?id=10).")} />
        </p>
      </section>

      <section id="joni" className="credits__section">
        <h2>{say("The photographs of Joni")}</h2>
        <p className="credits__lead">
          <Rich text={say("Two photographers made the pictures for this album. Norman Seeff worked with her in a studio. Joel Bernstein went out with her on a frozen lake in Wisconsin. These photographs are **copyrighted, and all rights are reserved**. They are not free to copy from here.")} />
        </p>
        <ul className="credits__pictures">
          {JONI_PHOTOS.map(({ file, alt, photographer, proof, background }) => (
            <li key={file} className="picture">
              <span className="picture__frame">
                <Image src={`/photos/${encodeURIComponent(file)}`} width={84} height={84} alt={say(alt)} className="picture__thumb" />
              </span>
              <div>
                <p className="picture__credit">
                  {photographer ? say({ credit: photographer }).credit : say("Photographer not confirmed")}
                  {proof && <>. <a href={proof} target="_blank" rel="noreferrer">{say("How we know")}</a></>}
                </p>
                {background && <p className="picture__where">{fill(say("Behind the words of {title}"), { title: getSongBySlug(background.song)!.title })}</p>}
                {SONGS.filter(({ slug }) => GALLERIES[slug].some(({ src }) => src === `/photos/${encodeURIComponent(file)}`))
                  .map(({ slug, title }) => <p key={slug} className="picture__where">{fill(say("In the gallery of {title}"), { title })}</p>)}
              </div>
            </li>
          ))}
        </ul>
        <p className="credits__small">
          {say("Where it says “not confirmed,” the picture is probably by one of the two, but we haven’t found a source that says which.")}
        </p>
      </section>

      <section id="songs" className="credits__section">
        <h2>{say("Song by song")}</h2>
        <p className="credits__lead">
          {say("Where each story comes from, and who took the pictures. The name takes you to the original, and the licence tells you what you may do with it. Many pictures were made smaller for this site, and some are cropped.")}
        </p>
        <nav className="credits__songs" aria-label={say("Songs")}>
          {SONG_CREDITS.map(({ slug, title }) => <a key={slug} href={`#${slug}`}>{title}</a>)}
        </nav>

        {SONG_CREDITS.map(({ slug, title, sources, looseQuote, pictures }) => (
          <section key={slug} id={slug} className="credits__song">
            <h3><Link href={`/song/${slug}`}>{title}</Link></h3>
            <h4>{say("Read")}</h4>
            <ul className="credits__sources">
              {sources.map(({ name, url }) => (
                <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>
              ))}
            </ul>
            {looseQuote && (
              <p className="credits__small">
                {say("The quote at the top of that page is said to be hers. We haven’t found where she said it.")}
              </p>
            )}
            <h4>{say("Seen")}</h4>
            <Pictures items={pictures} say={say} />
          </section>
        ))}

        {ROOMS.map(({ id, title, pictures }) => (
          <section key={id} id={id} className="credits__song">
            <h3>{say(title)}</h3>
            <Pictures items={pictures} say={say} />
          </section>
        ))}
      </section>

      <section id="museum" className="credits__section">
        <h2>{say("Made for this museum")}</h2>
        <ul className="credits__list">
          <li><Rich text={say("**The texts.** The stories, the notes under the lyrics, the captions and the explanations were written for this site.")} /></li>
          <li><Rich text={say("**The drawings.** The small scenes beside the lyrics, the map and its details, and the pieces you can play with. They are drawings, and not evidence of anything.")} /></li>
          <li><Rich text={say("**The symbols of the songs.** Five were drawn for the site. The coyote, the red plane, the guitar player and the boy began as illustrations whose author we have not been able to name.")} /></li>
        </ul>
      </section>

      <section id="borrowed" className="credits__section">
        <h2>{say("Tools and data")}</h2>
        <ul className="credits__list">
          <li><Rich text={say("**When each line is sung.** The timings that let the lyrics follow the music come from [lrclib.net](https://lrclib.net), a free collection made by its users. We took the times, not the words.")} /></li>
          <li><Rich text={say("**The music.** It plays from YouTube, in YouTube’s own player, from the album as her label publishes it there. Two nights of 1975 were shared there by other people: Augusta by James Milliken, and Toronto by MrBroaderSensibilities. Sharon Bell’s record of 1979 was shared by Prairie to Pine. Montreal 1975, and Durham, Boston and Fort Worth 1976, are from “Joni Mitchell Archives, Vol. 4” (Rhino, 2024). No recording is kept on this site.")} /></li>
          <li><Rich text={say("**The thirty seconds of each song, with her chords.** They are the samples that Apple Music offers, and they play from there. The whole songs come from the label’s videos on YouTube.")} /></li>
          <li><Rich text={say("**The guitar, the bass and the piano that you can play.** They are real instruments, recorded note by note by people who gave the recordings away ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)). The guitar is [Shinyguitar](https://github.com/sfzinstruments/karoryfer.shinyguitar), an archtop played by D. Smolken for Karoryfer. The bass is [flbass](https://github.com/cleary/samples-flbass), a fretless Maton recorded by cleary. The piano is an old upright Knight, recorded by Simon Dalzell, from the [Versilian Community Sample Library](https://github.com/sgossner/VCSL). None of them is the instrument on the record.")} /></li>
          <li><Rich text={say("**The maps.** Coastlines from [Natural Earth](https://www.naturalearthdata.com), and state borders from the US Census Bureau, prepared as [world-atlas](https://github.com/topojson/world-atlas) and [us-atlas](https://github.com/topojson/us-atlas).")} /></li>
          <li><Rich text={say("**The lights at night.** The globe on the last page is made from the Black Marble map, by [NASA Earth Observatory](https://visibleearth.nasa.gov/images/144898/earth-at-night-black-marble-2016-color-maps) (Joshua Stevens and Miguel Román). Public domain.")} /></li>
          <li><Rich text={say("**The letters.** Italiana, Cormorant Garamond, IM Fell English, Courier Prime, Reenie Beanie and Homemade Apple, all free, from [Google Fonts](https://fonts.google.com).")} /></li>
        </ul>
      </section>

      <footer className="credits__footer">
        <p>{say("If something here is yours and the credit is wrong, it’s a mistake, not a decision.")}</p>
        <Link href="/the-map">← {t("Back to the Map")}</Link>
      </footer>
    </main>
  );
}

function Pictures({ items, say }: { items: Picture[]; say: Say }) {
  return (
    <ul className="credits__pictures">
      {items.map(({ photo, author, licence, licenceUrl, also }) => (
        <li key={photo.src} className="picture">
          <span className="picture__frame">
            <Image src={photo.src} width={84} height={84} alt="" className="picture__thumb" style={{ objectPosition: photo.position }} />
          </span>
          <div>
            <p className="picture__caption">{say(photo).caption}</p>
            <p className="picture__credit">
              <a href={photo.creditUrl} target="_blank" rel="noreferrer">{author ? say({ credit: author }).credit : say("Author unknown")}</a>
              {". "}
              {licenceUrl ? <a href={licenceUrl} target="_blank" rel="noreferrer">{licence}</a> : say({ credit: licence }).credit}
            </p>
            {also.length > 0 && <p className="picture__where">{fill(say("Also in {songs}"), { songs: also.join(", ") })}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
