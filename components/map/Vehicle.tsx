import type { JourneySlug } from "@/lib/songs-data";

const INK = "#2b1d10";

/** A tour bus for the two tours, and her white Mercedes for the drive. Both face left. */
export default function Vehicle({ journey, facing, width = 72 }: {
  journey: JourneySlug;
  facing: "left" | "right";
  width?: number;
}) {
  return (
    <svg
      viewBox="0 0 72 36"
      width={width}
      height={width / 2}
      aria-hidden="true"
      style={{ transform: facing === "right" ? "scaleX(-1)" : undefined }}
    >
      <ellipse cx="36" cy="33.5" rx="31" ry="2.2" fill={INK} opacity="0.25" />
      {journey === "solo" ? <Mercedes /> : <Bus color={journey === "thunder" ? "#8c2f3b" : "#2f5a70"} />}
    </svg>
  );
}

function Wheel({ x }: { x: number }) {
  return (
    <g>
      <circle cx={x} cy="29" r="4.8" fill={INK} />
      <circle cx={x} cy="29" r="2" fill="#d9c8a6" />
    </g>
  );
}

function Bus({ color }: { color: string }) {
  return (
    <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
      <path d="M5 28.5V11q0-6 6-6.5h50q6 0 6 6v18z" fill={color} />
      <path d="M5 21.5h62" stroke="#ede1c8" strokeWidth="2" />
      <path d="M5.6 9.5h8.4v8H5z" fill="#dbe6e6" />
      {[18, 28, 38, 48, 58].map((x) => (
        <rect key={x} x={x} y="9" width="7" height="7" rx="1" fill="#dbe6e6" />
      ))}
      <g stroke="none"><Wheel x={17} /><Wheel x={54} /></g>
    </g>
  );
}

function Mercedes() {
  return (
    <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
      <path d="M3 28.5v-6q1-3.5 7-4.2l11-1.6 8.5-8q1.4-1.2 4-1.2h12q3 0 4.8 2l5.7 7 9 1.4q4 .8 4 4.6v6z" fill="#fbf7ec" />
      <path d="M25 16.6l6.4-6q.8-.7 2.4-.7h3.7v6.7zM40.4 9.9h5q1.8 0 2.8 1.2l4.3 5.5H40.4z" fill="#b9cdd2" />
      <path d="M39 17v11M4 23.4h64" strokeWidth="0.9" />
      <path d="M43 20h3.4" strokeWidth="1.2" />
      <path d="M4.2 20.6h2.6v2H3.6z" fill="#f2c65a" strokeWidth="0.9" />
      <g stroke="none"><Wheel x={17} /><Wheel x={55} /></g>
    </g>
  );
}
