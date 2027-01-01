"use client";

import { useT } from "@/components/i18n/hooks";
import { DUKE } from "@/lib/radio";
import Listen from "../song/Listen";

/** It lasts 396 seconds. It stops a little before the end, so that no other song comes after it. */
const WHOLE = 395;

/**
 * The song on a stage, nine months before the record, when it had another name.
 * The video has no subtitles, and the times that go around are those of the record: that's why nothing here follows her words.
 */
export default function Duke() {
  const t = useT();
  return (
    <section className="pane__live">
      <h4>{t("When it had another name")}</h4>
      <p>{t("On February 7, 1976, Joni sang it at Duke University, in Durham, North Carolina. It was called “Traveling” then, and the record was nine months away.")}</p>
      <Listen slug={DUKE} from={0} until={WHOLE} label="Hear it live at Duke" />
      <p className="pane__livenote">{t("The window doesn’t follow this one. The recording comes without subtitles, so we couldn’t measure each line, or check if any words were different that night.")}</p>
    </section>
  );
}
