import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GALLERIES, JONI_PHOTOS } from "@/lib/gallery";
import { getSongBySlug, SONGS } from "@/lib/songs-data";
import { MUSICIANS, PICTURE_COUNT, ROOMS, SONG_CREDITS, type Picture } from "./collect";
import "@/styles/credits.css";

export const metadata: Metadata = {
  title: "Credits and sources",
  description:
    "Who took the photographs, who played on the record, and where each story comes from: every credit and source of this unofficial museum of Joni Mitchell's Hejira (1976).",
};

const ALBUM_CREDITS = "https://jonimitchell.com/music/album.cfm?id=10";

export default function CreditsPage() {
  return (
    <main className="credits">
      <nav className="credits__nav">
        <Link href="/the-map">← Map</Link>
      </nav>

      <header className="credits__header">
        <h1>Credits and sources</h1>
        <p>
          This museum is full of things other people made. There are {PICTURE_COUNT} pictures here from
          libraries, museums and strangers with good cameras, and this is where they get their names back.
        </p>
      </header>

      <section className="credits__notice" aria-labelledby="notice">
        <h2 id="notice">Whose is it?</h2>
        <p>
          <strong>This is an unofficial tribute.</strong> Nobody connected with Joni Mitchell, her record
          company or her publishers has made it, paid for it or approved it.
        </p>
        <p>
          The songs, the lyrics, the recordings and the album artwork belong to their owners. All nine songs
          are by Joni Mitchell, © 1976 Crazy Crow Music. They are here so that they can be understood and
          enjoyed, and nothing here is for sale. The best thank-you is to buy the record.
        </p>
      </section>

      <nav className="credits__contents" aria-label="On this page">
        <a href="#record">The record</a>
        <a href="#joni">Photographs of Joni</a>
        <a href="#songs">Song by song</a>
        <a href="#museum">Made for this museum</a>
        <a href="#borrowed">Tools and data</a>
      </nav>

      <section id="record" className="credits__section">
        <h2>The people on the record</h2>
        <p className="credits__lead">
          {MUSICIANS.length} musicians in all, and never more than{" "}
          {Math.max(...SONG_CREDITS.map(({ slug }) => getSongBySlug(slug)!.personnel.length))} on one song.
        </p>
        <ul className="credits__people">
          {MUSICIANS.map(({ name, instruments, songs }) => (
            <li key={name}>
              <h3>{name}</h3>
              <p>{instruments}</p>
              <p className="credits__plays">
                {songs.length === SONG_CREDITS.length
                  ? "On every song"
                  : songs.map(({ slug, title }, i) => (
                      <span key={slug}>{i > 0 && ", "}<Link href={`/song/${slug}`}>{title}</Link></span>
                    ))}
              </p>
            </li>
          ))}
        </ul>
        <p className="credits__small">
          The cover: designed by Joni Mitchell, with art direction by Glen Christensen, photographs by Norman
          Seeff and Joel Bernstein, and prints by Keith Williamson. From the{" "}
          <a href={ALBUM_CREDITS} target="_blank" rel="noreferrer">album credits at jonimitchell.com</a>.
        </p>
      </section>

      <section id="joni" className="credits__section">
        <h2>The photographs of Joni</h2>
        <p className="credits__lead">
          Two photographers made the pictures for this album. Norman Seeff worked with her in a studio. Joel
          Bernstein went out with her on a frozen lake in Wisconsin. These photographs are{" "}
          <strong>copyrighted, and all rights are reserved</strong>. They are not free to copy from here.
        </p>
        <ul className="credits__pictures">
          {JONI_PHOTOS.map(({ file, alt, photographer, proof, background }) => (
            <li key={file} className="picture">
              <span className="picture__frame">
                <Image src={`/photos/${encodeURIComponent(file)}`} width={84} height={84} alt={alt} className="picture__thumb" />
              </span>
              <div>
                <p className="picture__credit">
                  {photographer ?? "Photographer not confirmed"}
                  {proof && <>. <a href={proof} target="_blank" rel="noreferrer">How we know</a></>}
                </p>
                {background && <p className="picture__where">Behind the words of {getSongBySlug(background.song)!.title}</p>}
                {SONGS.filter(({ slug }) => GALLERIES[slug].some(({ src }) => src === `/photos/${encodeURIComponent(file)}`))
                  .map(({ slug, title }) => <p key={slug} className="picture__where">In the gallery of {title}</p>)}
              </div>
            </li>
          ))}
        </ul>
        <p className="credits__small">
          Where it says “not confirmed,” the picture is probably by one of the two, but we haven’t found a
          source that says which.
        </p>
      </section>

      <section id="songs" className="credits__section">
        <h2>Song by song</h2>
        <p className="credits__lead">
          Where each story comes from, and who took the pictures. The name takes you to the original, and the
          licence tells you what you may do with it. Many pictures were made smaller for this site, and some
          are cropped.
        </p>
        <nav className="credits__songs" aria-label="Songs">
          {SONG_CREDITS.map(({ slug, title }) => <a key={slug} href={`#${slug}`}>{title}</a>)}
        </nav>

        {SONG_CREDITS.map(({ slug, title, sources, looseQuote, pictures }) => (
          <section key={slug} id={slug} className="credits__song">
            <h3><Link href={`/song/${slug}`}>{title}</Link></h3>
            <h4>Read</h4>
            <ul className="credits__sources">
              {sources.map(({ name, url }) => (
                <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>
              ))}
            </ul>
            {looseQuote && (
              <p className="credits__small">
                The quote at the top of that page is said to be hers. We haven’t found where she said it.
              </p>
            )}
            <h4>Seen</h4>
            <Pictures items={pictures} />
          </section>
        ))}

        {ROOMS.map(({ id, title, pictures }) => (
          <section key={id} id={id} className="credits__song">
            <h3>{title}</h3>
            <Pictures items={pictures} />
          </section>
        ))}
      </section>

      <section id="museum" className="credits__section">
        <h2>Made for this museum</h2>
        <ul className="credits__list">
          <li><strong>The texts.</strong> The stories, the notes under the lyrics, the captions and the explanations were written for this site.</li>
          <li><strong>The drawings.</strong> The small scenes beside the lyrics, the map and its details, and the pieces you can play with. They are drawings, and not evidence of anything.</li>
          <li><strong>The symbols of the songs.</strong> Five were drawn for the site. The coyote, the red plane, the guitar player and the boy began as illustrations whose author we have not been able to name.</li>
        </ul>
      </section>

      <section id="borrowed" className="credits__section">
        <h2>Tools and data</h2>
        <ul className="credits__list">
          <li><strong>When each line is sung.</strong> The timings that let the lyrics follow the music come from <a href="https://lrclib.net" target="_blank" rel="noreferrer">lrclib.net</a>, a free collection made by its users. We took the times, not the words.</li>
          <li><strong>The music.</strong> It plays from YouTube, in YouTube’s own player, from the album as her label publishes it there. No recording is kept on this site.</li>
          <li>
            <strong>The thirty seconds of each song, with her chords.</strong> They are the samples that Apple Music offers, and they play from there. The whole songs
            come from the label’s videos on YouTube.
          </li>
          <li>
            <strong>The guitar, the bass and the piano that you can play.</strong> They are real instruments, recorded note by note by people who gave the recordings away
            (<a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer">CC0</a>). The guitar is
            {" "}<a href="https://github.com/sfzinstruments/karoryfer.shinyguitar" target="_blank" rel="noreferrer">Shinyguitar</a>, an archtop played by D. Smolken for Karoryfer. The bass is
            {" "}<a href="https://github.com/cleary/samples-flbass" target="_blank" rel="noreferrer">flbass</a>, a fretless Maton recorded by cleary. The piano is an old upright Knight, recorded by Simon Dalzell, from the
            {" "}<a href="https://github.com/sgossner/VCSL" target="_blank" rel="noreferrer">Versilian Community Sample Library</a>. None of them is the instrument on the record.
          </li>
          <li><strong>The maps.</strong> Coastlines from <a href="https://www.naturalearthdata.com" target="_blank" rel="noreferrer">Natural Earth</a>, and state borders from the US Census Bureau, prepared as <a href="https://github.com/topojson/world-atlas" target="_blank" rel="noreferrer">world-atlas</a> and <a href="https://github.com/topojson/us-atlas" target="_blank" rel="noreferrer">us-atlas</a>.</li>
          <li><strong>The lights at night.</strong> The globe on the last page is made from the Black Marble map, by <a href="https://visibleearth.nasa.gov/images/144898/earth-at-night-black-marble-2016-color-maps" target="_blank" rel="noreferrer">NASA Earth Observatory</a> (Joshua Stevens and Miguel Román). Public domain.</li>
          <li><strong>The letters.</strong> Italiana, Cormorant Garamond, IM Fell English, Courier Prime, Reenie Beanie and Homemade Apple, all free, from <a href="https://fonts.google.com" target="_blank" rel="noreferrer">Google Fonts</a>.</li>
        </ul>
      </section>

      <footer className="credits__footer">
        <p>If something here is yours and the credit is wrong, it’s a mistake, not a decision.</p>
        <Link href="/the-map">← Back to the Map</Link>
      </footer>
    </main>
  );
}

function Pictures({ items }: { items: Picture[] }) {
  return (
    <ul className="credits__pictures">
      {items.map(({ photo, author, licence, licenceUrl, also }) => (
        <li key={photo.src} className="picture">
          <span className="picture__frame">
            <Image src={photo.src} width={84} height={84} alt="" className="picture__thumb" style={{ objectPosition: photo.position }} />
          </span>
          <div>
            <p className="picture__caption">{photo.caption}</p>
            <p className="picture__credit">
              <a href={photo.creditUrl} target="_blank" rel="noreferrer">{author}</a>
              {". "}
              {licenceUrl ? <a href={licenceUrl} target="_blank" rel="noreferrer">{licence}</a> : licence}
            </p>
            {also.length > 0 && <p className="picture__where">Also in {also.join(", ")}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
