/** The strange boy has no photograph. What is left of him is a yellow skateboard, rolling on by itself. */
export default function EmptySkateboard() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="A yellow skateboard rolling by itself along an empty sidewalk, with a long evening shadow" className="ending__drawing">
      <rect width="400" height="300" fill="#e3c79a" />
      <path d="M0 0 H400 V96 H0 Z" fill="#c98f62" />
      {/* a wall with a closed door, and the light of the evening on it */}
      <path d="M0 0 H400 V84 H0 Z" fill="#b87650" />
      <path d="M0 22 H400 M0 44 H400 M0 66 H400 M40 0 V22 M120 0 V22 M200 0 V22 M280 0 V22 M360 0 V22 M80 22 V44 M160 22 V44 M240 22 V44 M320 22 V44 M40 44 V66 M120 44 V66 M200 44 V66 M280 44 V66 M360 44 V66 M80 66 V84 M160 66 V84 M240 66 V84 M320 66 V84" stroke="#a3623f" strokeWidth="1.5" />
      <path d="M292 0 h64 v84 h-64 z" fill="#44606a" />
      <path d="M300 0 h48 v76 h-48 z" fill="#547682" />
      <circle cx="342" cy="44" r="3.5" fill="#f0d79a" />
      <path d="M0 84 H400 V98 H0 Z" fill="#8f6a4d" />
      <path d="M96 98 L24 300 M212 98 L196 300 M328 98 L372 300 M0 164 H400" stroke="#c4a171" strokeWidth="2.5" />
      {/* its own shadow, much longer than it is */}
      <path d="M150 214 L392 262 L384 282 L128 226 Z" fill="#7c5a45" opacity=".5" />
      <g transform="rotate(-3 150 200)">
        <path d="M58 184 q8 13 24 15 h140 q18 -2 27 -16 l5 5 q-7 22 -31 24 h-142 q-21 -1 -28 -22 z" fill="#f2c230" />
        <path d="M84 201 h136" stroke="#c9931a" strokeWidth="3" />
        <path d="M94 211 h22 v6 h-22 z M196 211 h22 v6 h-22 z" fill="#6c6f72" />
        {[97, 113, 199, 215].map((x) => (
          <g key={x}>
            <circle cx={x} cy="222" r="8.5" fill="#b83b2a" />
            <circle cx={x} cy="222" r="3" fill="#f3e4c4" />
          </g>
        ))}
      </g>
      <path d="M8 196 h34 M0 210 h44 M16 224 h30" stroke="#fff7e2" strokeWidth="3" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}
