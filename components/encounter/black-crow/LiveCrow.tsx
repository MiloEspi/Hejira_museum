"use client";

import { useT } from "@/components/i18n/hooks";
import { CROW_LIVE } from "@/lib/radio";
import Listen from "../song/Listen";

/** How long the recording is, in seconds */
const WHOLE = 236;
/** What the flight says, and who says it. The magpies are in the chapter of the bird, above. */
const SOURCES = [
  { name: "Wikipedia, “SS Asbury Park”, later the Langdale Queen", url: "https://en.wikipedia.org/wiki/MV_Langdale_Queen" },
  { name: "AirHistory.net, the Beaver C-FHRT of Tyee Airways", url: "https://www.airhistory.net/photo/98234/C-FHRT" },
  { name: "Wikipedia, “Pacific International”", url: "https://en.wikipedia.org/wiki/Pacific_International" },
  { name: "University of Exeter, on the magpies", url: "https://news-archive.exeter.ac.uk/2014/august/title_406690_en.html" },
];

/** The song on a stage, before the record. Nobody has published when she sings each line, so the crow doesn’t fly with this one. */
export default function LiveCrow() {
  const t = useT();
  return (
    <section className="flight__live">
      <div>
        <h4>{t("The same crow, on a stage")}</h4>
        <p>{t("She sang it in Fort Worth, Texas, on May 16, 1976, six months before the record came out. The drawing doesn’t move with this one: we couldn’t confirm when she sings each line that night.")}</p>
        <Listen slug={CROW_LIVE} from={0} until={WHOLE} label="Hear it live in Fort Worth" />
      </div>
      <p className="flight__sources">
        {t("Where this comes from:")}{" "}
        {SOURCES.map(({ name, url }, i) => <span key={url}>{i > 0 && " · "}<a href={url} target="_blank" rel="noopener noreferrer" lang="en">{name}</a></span>)}
      </p>
    </section>
  );
}
