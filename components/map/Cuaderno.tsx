"use client";

import { ReactNode } from "react";

/**
 * Cuaderno.tsx — The paper notebook wrapper for the map.
 * Provides paper texture, burnt edges, coffee stains, binding shadow,
 * wood frame border, and the "worn travel journal" aesthetic.
 */
export default function Cuaderno({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex items-center justify-center min-h-screen p-[2vh_2vw]"
      style={{
        background: "radial-gradient(ellipse at center, #4a3a22 0%, #2a1f10 80%)",
      }}
    >
      {/* Wood frame border */}
      <div
        className="relative"
        style={{
          padding: "12px",
          background: `
            linear-gradient(135deg, #5a3a18 0%, #7a5228 15%, #6a4420 30%, #8a6030 50%, #6a4420 70%, #7a5228 85%, #5a3a18 100%)
          `,
          borderRadius: "6px",
          boxShadow: `
            0 0 0 2px rgba(0,0,0,0.5),
            inset 0 0 0 1px rgba(120, 90, 50, 0.3),
            0 40px 100px rgba(0,0,0,0.8)
          `,
        }}
      >
        {/* Wood grain texture overlay */}
        <div
          className="absolute inset-0 pointer-events-none rounded-[6px]"
          style={{
            backgroundImage: `
              repeating-linear-gradient(
                92deg,
                transparent 0px,
                transparent 3px,
                rgba(0,0,0,0.06) 3px,
                rgba(0,0,0,0.06) 4px
              )
            `,
            mixBlendMode: "multiply",
          }}
        />
        {/* Wood highlights */}
        <div
          className="absolute inset-0 pointer-events-none rounded-[6px]"
          style={{
            background: `
              linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 20%, transparent 80%, rgba(0,0,0,0.15) 100%)
            `,
          }}
        />

        {/* Inner paper */}
        <div
          className="relative overflow-hidden"
          style={{
            width: "min(1800px, 98vw)",
            height: "min(840px, 90vh)",
            background:
              "radial-gradient(ellipse 80% 60% at 50% 50%, var(--paper) 0%, var(--paper-deep) 75%, var(--paper-shadow) 100%)",
            boxShadow: `
              inset 0 0 80px rgba(120, 90, 50, 0.18),
              inset 0 0 200px rgba(80, 50, 20, 0.12)
            `,
            borderRadius: "2px",
            transform: "rotate(-0.3deg)",
          }}
        >
          {/* Paper texture overlay (stains, grain) */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `
                radial-gradient(circle at 20% 30%, rgba(110,82,53,0.08) 0%, transparent 40%),
                radial-gradient(circle at 80% 70%, rgba(110,82,53,0.06) 0%, transparent 40%),
                radial-gradient(circle at 50% 50%, transparent 30%, rgba(110,82,53,0.04) 100%)
              `,
              mixBlendMode: "multiply",
            }}
          />

          {/* Paper grain via SVG feTurbulence */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.4 0 0 0 0 0.3 0 0 0 0 0.15 0 0 0 0.15 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")`,
              opacity: 0.35,
              mixBlendMode: "multiply",
            }}
          />

          {/* Binding shadow on left */}
          <div
            className="absolute left-0 top-0 bottom-0 w-[30px] pointer-events-none z-10"
            style={{
              background: "linear-gradient(to right, rgba(0,0,0,0.25), transparent)",
            }}
          />



          {/* Coffee stains */}
          <CoffeeStain className="top-[200px] right-[200px]" size={80} rotation={20} />
          <CoffeeStain className="bottom-[220px] left-[280px]" size={50} rotation={0} />

          {/* Map header */}
          <div className="absolute top-[18px] left-1/2 -translate-x-1/2 text-center z-[6] pointer-events-none">
            <div
              style={{
                fontFamily: "var(--font-italiana), serif",
                fontSize: "42px",
                fontWeight: 400,
                color: "var(--ink)",
                letterSpacing: "0.12em",
                lineHeight: 1,
              }}
            >
              Hejira
            </div>
            <div
              style={{
                fontFamily: "var(--font-reenie-beanie), cursive",
                fontSize: "22px",
                color: "var(--ink-soft)",
                marginTop: "6px",
                letterSpacing: "0.02em",
              }}
            >
              a map of three journeys
            </div>
            <div
              style={{
                fontFamily: "var(--font-courier-prime), monospace",
                fontSize: "10px",
                color: "var(--ink-faded)",
                letterSpacing: "0.5em",
                marginTop: "6px",
              }}
            >
              — 1975 / 1976 —
            </div>
          </div>

          {/* Decorative scribbles */}
          <Scribble
            className="top-[90px] left-[40px]"
            rotation={-4}
            text={`"the road became a\nmetaphor for my life"`}
          />
          <Scribble
            className="bottom-[80px] left-[40px]"
            rotation={3}
            text={`from the Arabic hijrah —\nexodus, departure`}
          />
          <Scribble
            className="top-[95px] right-[40px]"
            rotation={2}
            text={`nine songs, written during\nand after three journeys`}
            align="right"
          />

          {/* Decorative crow feather (1800s writing quill) — bottom right of paper */}
          <div className="absolute bottom-[40px] right-[40px] z-[2] pointer-events-none opacity-[0.7]">
            <svg width="100" height="200" viewBox="0 0 60 120">
              <g transform="translate(30, 60) rotate(-20)">
                {/* Main feather shape (vane) */}
                <path d="M 0 -50 C -20 -30, -25 10, -2 30 C -1 35, 0 40, 0 40 C 0 40, 1 35, 2 30 C 25 10, 20 -30, 0 -50 Z" fill="#1a1a1a" opacity="0.85" />
                {/* Feather splits/cuts for realistic worn look */}
                <path d="M -2 10 L -18 -5 L -5 5 Z" fill="var(--paper)" opacity="0.6" />
                <path d="M 2 0 L 16 -15 L 6 -5 Z" fill="var(--paper)" opacity="0.6" />
                <path d="M -1 -20 L -15 -30 L -4 -22 Z" fill="var(--paper)" opacity="0.6" />
                
                {/* Shaft and Nib */}
                <path d="M 0 -50 Q 2 0 0 45 L -1 52 L 1 52 Z" fill="#0a0a0a" />
                {/* Nib split */}
                <line x1="0" y1="45" x2="0" y2="52" stroke="var(--paper)" strokeWidth="0.5" />
                
                {/* Ink stains near the nib */}
                <circle cx="-1" cy="54" r="1.5" fill="#1a1208" opacity="0.8" />
                <circle cx="2" cy="56" r="0.8" fill="#1a1208" opacity="0.6" />
                <circle cx="-3" cy="50" r="0.5" fill="#1a1208" opacity="0.4" />
              </g>
            </svg>
          </div>

          {/* Content (map, markers, etc.) */}
          {children}
        </div>
      </div>
    </div>
  );
}


function CoffeeStain({ className, size, rotation }: { className: string; size: number; rotation: number }) {
  return (
    <div
      className={`absolute pointer-events-none z-[2] rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(ellipse at center, transparent 30%, rgba(101, 67, 33, 0.15) 60%, rgba(101, 67, 33, 0.25) 70%, transparent 75%)`,
        transform: `rotate(${rotation}deg)`,
      }}
    />
  );
}

function Scribble({
  className,
  rotation,
  text,
  align = "left",
}: {
  className: string;
  rotation: number;
  text: string;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`absolute pointer-events-none z-[3] ${className}`}
      style={{
        fontFamily: "var(--font-reenie-beanie), cursive",
        color: "var(--ink)",
        fontSize: "20px",
        fontStyle: "italic",
        opacity: 0.85,
        lineHeight: 1.3,
        maxWidth: "200px",
        transform: `rotate(${rotation}deg)`,
        textAlign: align,
        whiteSpace: "pre-line",
      }}
    >
      {text}
    </div>
  );
}
