"use client";

import { SHARON_RECORD } from "@/lib/radio";
import Listen from "../song/Listen";

/** Sharon Bell's own recording, whole */
export default function SharonSings() {
  return <Listen slug={SHARON_RECORD} from={0} until={201} label="Hear Sharon sing" />;
}
