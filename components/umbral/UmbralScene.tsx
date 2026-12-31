"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { animate as tween, motion, useAnimate, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import CapeFigure from "@/components/encounter/CapeFigure";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import { useLocale, useT } from "@/components/i18n/hooks";
import { pathIn } from "@/lib/i18n";

const SnowField = dynamic(() => import("./SnowField"), { ssr: false });

export default function UmbralScene() {
  const router = useRouter();
  const locale = useLocale();
  const t = useT();
  const [scope, animate] = useAnimate();
  const [done, setDone] = useState(false);
  // 0 is the woman on the ice, 1 the crow, and past 1 it is flying away
  const [wings, setWings] = useState(0.04);
  const reducedMotion = useReducedMotion();
  const hasStarted = useRef(false);
  const hasExited = useRef(false);

  const startSequence = useCallback(async () => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    // t=0.3s: she is there, and it is snowing
    animate("#joni-wrapper", { opacity: 1 }, { duration: 0.8, ease: "easeOut", delay: 0.3 });

    // t=1.0s: the words
    animate("#subtitle", { opacity: 1 }, { duration: 0.6, ease: "easeOut", delay: 1.0 });
    animate("#title-hejira", { opacity: 1, y: 0 }, { duration: 0.8, ease: "easeOut", delay: 1.4 });
    animate("#cta", { opacity: 1 }, { duration: 0.5, ease: "easeOut", delay: 2.2 });

    if (reducedMotion) {
      // The same change without movement: she fades from one picture to the next
      await new Promise((r) => setTimeout(r, 1900));
      for (const next of [0.6, 1]) {
        await animate("#joni-wrapper", { opacity: 0 }, { duration: 0.35 });
        setWings(next);
        await animate("#joni-wrapper", { opacity: 1 }, { duration: 0.5 });
        await new Promise((r) => setTimeout(r, 700));
      }
    } else {
      // The wind gets into the cape, it opens, and she takes off
      await tween(0.04, 0.6, { duration: 1.6, delay: 1.1, ease: "easeInOut", onUpdate: setWings });
      await tween(0.6, 1, { duration: 1.1, delay: 0.35, ease: "easeInOut", onUpdate: setWings });
      await tween(1, 2, { duration: 1.1, ease: "easeIn", onUpdate: setWings });
    }
    setDone(true);
  }, [animate, reducedMotion]);

  const handleEnter = useCallback(async () => {
    if (hasExited.current) return;
    hasExited.current = true;

    // Fast exit choreography
    animate("#joni-wrapper", { opacity: 0 }, { duration: 0.4 });
    animate("#subtitle", { opacity: 0 }, { duration: 0.2 });
    animate("#title-hejira", { opacity: 0 }, { duration: 0.2 });
    animate("#cta", { opacity: 0 }, { duration: 0.2 });
    animate("#snow-wrapper", { opacity: 0 }, { duration: 0.4 });

    await new Promise((r) => setTimeout(r, 400));
    router.push(pathIn(locale, "/the-map"));
  }, [animate, router, locale]);

  // Auto-start the choreography on mount
  useEffect(() => {
    // On a timer, so that a mount undone at once (React's strict mode) never starts a second one
    const timer = setTimeout(startSequence, 0);
    return () => clearTimeout(timer);
  }, [startSequence]);

  // Automatically enter once the sequence is complete
  useEffect(() => {
    if (done) {
      const timer = setTimeout(() => {
        handleEnter();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [done, handleEnter]);

  // Enter, Space or Escape skips the intro without having to focus it first
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as Element).closest?.("a")) return;
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") handleEnter();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleEnter]);

  const open = Math.min(wings, 1);
  const lift = Math.max(0, (open - 0.68) / 0.32);
  const away = Math.max(wings - 1, 0);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        <motion.div
        ref={scope}
        className="fixed inset-0 w-screen h-screen flex items-center justify-center cursor-pointer overflow-hidden z-50"
        style={{ background: "#c9ced2" }}
        onClick={handleEnter}
        tabIndex={0}
        role="button"
        aria-label={t("Enter Hejira")}
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Image src="/illustrations/intro.svg" alt="" fill priority unoptimized className="object-cover pointer-events-none" />

        {/* Snow */}
        <motion.div
          id="snow-wrapper"
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.9 }}
          transition={{ duration: 1.6 }}
        >
          <SnowField />
        </motion.div>

        {/* Drawn in the same frame as the lake, so both crop together */}
        <svg
          id="joni-wrapper"
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label={t("A woman on a frozen lake opens her black cape, and it becomes the wings of a crow")}
          className="overflow-visible origin-[50%_71%] portrait:scale-[0.64] absolute inset-0 w-full h-full opacity-0 pointer-events-none"
        >
          <ellipse cx="800" cy="716" rx={80 + open * 110} ry={10 - open * 3} fill="#5f7080" opacity={(0.6 - open * 0.4) * (1 - away)} />
          <g transform={`translate(${800 + away * 260} ${512 - lift * 60 - away * 1100}) rotate(${lift * -5 + away * 12}) scale(${1.32 - away * 0.35})`}>
            {/* While it flies, the wings beat */}
            <CapeFigure open={away > 0 ? 1 - 0.16 * Math.sin(away * Math.PI * 4) ** 2 : open} />
          </g>
        </svg>

        <div className="umbral__language" onClick={(e) => e.stopPropagation()}>
          <LanguageSwitch />
        </div>

        {/* Title block — positioned bottom */}
        <div className="absolute bottom-[9%] left-1/2 -translate-x-1/2 text-center w-[90%] max-w-[700px]">
          {/* Subtitle */}
          <p
            id="subtitle"
            className="opacity-0"
            style={{
              fontFamily: "var(--font-im-fell-english), serif",
              fontSize: "clamp(16px, 2.4vw, 28px)",
              color: "#3a3440",
              fontStyle: "italic",
              letterSpacing: "0.18em",
              lineHeight: 1.5,
            }}
          >
            <em style={{ color: "#1f1b25", fontWeight: 400 }}>{t("running away")}</em>{" "}
            {t("with honor")}
          </p>

          {/* HEJIRA title */}
          <motion.h1
            id="title-hejira"
            className="opacity-0 mt-0"
            initial={{ y: 12 }}
            style={{
              fontFamily: "var(--font-italiana), serif",
              fontSize: "clamp(76px, 10vw, 140px)",
              color: "#1f1b25",
              letterSpacing: "0.14em",
              lineHeight: 1,
            }}
          >
            Hejira
          </motion.h1>
        </div>

        {/* CTA */}
        <p
          id="cta"
          className="whitespace-nowrap absolute bottom-[3.5%] left-1/2 -translate-x-1/2 opacity-0 uppercase"
          style={{
            fontFamily: "var(--font-courier-prime), monospace",
            fontSize: "14px",
            letterSpacing: "0.24em",
            color: "#3a3440",
          }}
        >
          — {t("entering the museum")} —
        </p>
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
