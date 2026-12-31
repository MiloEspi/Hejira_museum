"use client";

import { useT } from "@/components/i18n/hooks";
import { FORT_WORTH } from "@/lib/radio";
import Listen from "../song/Listen";
import { WHOLE_LIVE } from "./places";

/**
 * The song on a stage, six months before the record.
 * The video has no subtitles, and the times that go around are those of the record: that's why nothing here follows her words.
 */
export default function FortWorth() {
  const t = useT();
  return (
    <section className="live">
      <h4 className="live__title">{t("The same letter, on a stage")}</h4>
      <p>{t("On May 16, 1976, Joni sang it in Fort Worth, Texas, with her guitar and without the choir of voices. The record was still six months away, so almost nobody there could know it.")}</p>
      <Listen slug={FORT_WORTH} from={0} until={WHOLE_LIVE} label="Hear it live in Fort Worth" />
      <p className="live__note">{t("The map stays still with this one. The recording comes without subtitles, so we couldn’t measure each line, or confirm if she changed any words that night.")}</p>
    </section>
  );
}
