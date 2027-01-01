"use client";

import { useT } from "@/components/i18n/hooks";
import { BOSTON } from "@/lib/radio";
import Listen from "../song/Listen";

/** As long as the video is, in seconds */
const WHOLE = 276;

/** The song on a stage, two weeks after the visit. Nobody has timed its lines, so the drawing doesn’t follow it, and the page says so. */
export default function Boston() {
  const t = useT();
  return (
    <section className="beale__live">
      <h4>{t("Two weeks later, on a stage")}</h4>
      <p>{t("On February 19, 1976, in Boston, she already had the song. She had been in Memphis at the beginning of that month, and the record would come in November.")}</p>
      <Listen slug={BOSTON} from={0} until={WHOLE} label="Hear it live in Boston" />
      <p>{t("The drawing stays still with this one. We couldn’t measure when each line begins, or confirm if she changed any words.")}</p>
    </section>
  );
}
