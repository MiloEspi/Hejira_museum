"use client";

import { useState } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

/** Beale Street empty, and the crowd of 1939 coming out of the bricks as you drag. */
export default function GhostStreet() {
  const t = useT();
  const [ghosts, setGhosts] = useState(35);

  return (
    <div className="ghosts">
      <div className="ghosts__intro">
        <h3 className="ghosts__heading">{t("Ghosts out of the bricks")}</h3>
        <p>
          {t("Standing on the ruined street, she saw it full. Drag the line and the people come back: a crowd outside a picture house, on Beale, in October 1939.")}
        </p>
      </div>

      <div className="ghosts__stage">
        <Image
          src="/photos/furry/beale-empty.webp"
          width={1200}
          height={800}
          alt={t("Beale Street with boarded-up buildings on both sides and nobody on the pavement")}
          sizes="(max-width: 1100px) 100vw, 1060px"
          className="ghosts__photo"
        />
        <Image
          src="/photos/furry/beale-1939.webp"
          width={1200}
          height={800}
          alt={t("Men and women in hats and coats gather under the lamp of a cinema entrance")}
          sizes="(max-width: 1100px) 100vw, 1060px"
          className="ghosts__photo ghosts__photo--then"
          style={{ opacity: ghosts / 100 }}
        />
      </div>

      <div className="ghosts__control">
        <button type="button" onClick={() => setGhosts(0)} className="ghosts__end">{t("What was there")}</button>
        <input
          type="range"
          min={0}
          max={100}
          value={ghosts}
          onChange={(e) => setGhosts(Number(e.target.value))}
          aria-label={t("How much of 1939 shows through")}
          aria-valuetext={t("{n} percent 1939", { n: ghosts })}
        />
        <button type="button" onClick={() => setGhosts(100)} className="ghosts__end">{t("What she saw")}</button>
      </div>

      <p className="ghosts__credits">
        {t("Two different corners of the same street. Empty:")}{" "}
        <a href={`${COMMONS}FROM_FOURTH_STREET,_LOOKING_WEST_-_Beale_Street_Historic_District,_Memphis,_Shelby_County,_TN_HABS_TENN,79-MEMPH,6-2.tif`} target="_blank" rel="noreferrer">
          {t("Historic American Buildings Survey, before the rebuilding")}
        </a>
        . {t("Full:")}{" "}
        <a href={`${COMMONS}Entrance_to_a_movie_house,_Beale_Street,_Memphis,_Tennessee,..._(3110574828).jpg`} target="_blank" rel="noreferrer">
          Marion Post Wolcott, 1939
        </a>
        . {t("Library of Congress, public domain.")}
      </p>
    </div>
  );
}
