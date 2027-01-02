/*
 * Small things that live on the map. The SVG itself moves them, and not CSS: the site stops CSS animations for whoever asks
 * for less motion, and a computer with its window effects turned off asks for it without knowing. They are slow and very small.
 * Places are in units of the map: lib/last-flight.ts.
 */

const Sail = ({ path, dur, begin = 0, children }: { path: string; dur: number; begin?: number; children: React.ReactNode }) => (
  <g>
    {children}
    <animateMotion path={path} dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" calcMode="linear" />
  </g>
);

const Smoke = ({ x, y, dark = false }: { x: number; y: number; dark?: boolean }) => (
  <g fill={dark ? "#2b2a33" : "#d9d3c8"}>
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={x} cy={y} r="0.4" opacity="0">
        {[["cx", `${x};${x - 3};${x - 9}`], ["cy", `${y};${y - 2.4};${y - 4.2}`], ["r", "0.4;1.2;2.3"], ["opacity", "0.9;0.6;0"]].map(([name, values]) => (
          <animate key={name} attributeName={name} values={values} dur="4.4s" begin={`${-i * 1.1}s`} repeatCount="indefinite" />
        ))}
      </circle>
    ))}
  </g>
);

const Steamer = () => (
  <g>
    <path d="M-5.5 1.6q5.5 1 11.4 0" fill="none" stroke="#d6ebe4" strokeWidth=".5" opacity=".7" />
    <path d="M-5 0L5.4 -.5L4.2 1.6H-4z" fill="#3a2c36" />
    <path d="M-3 -1.5H2.6V-.3H-3z" fill="#f6ead2" />
    <path d="M-.8 -3.4H.6V-1.5H-.8z" fill="#c8432f" />
    <Smoke x={0} y={-3.8} />
  </g>
);

const Dhow = () => (
  <g>
    <path d="M-3.6 0Q0 1.9 3.8 -.4L2.6 1.5H-2.4z" fill="#5b3530" />
    <path d="M-.6 -.2L1 -6.2L3.6 -.9z" fill="#fbeccb" />
    <path d="M-.6 -.2L1 -6.2L.9 -.5z" fill="#d8b98c" />
  </g>
);

const Camel = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`} fill="#6b3f34">
    <path d="M-1.9 0L-1.7 -1.9Q-1.2 -2.5 -.5 -2.5Q0 -3.7 .5 -2.5Q1.3 -2.5 1.6 -2L2.3 -3.3L3 -3.3L3 -2.9L2.5 -2.8L1.7 -1.2L1.6 0H1.3L1.1 -1.3H-1.2L-1.5 0z" />
  </g>
);

export default function MapLife() {
  return (
    <g aria-hidden="true">
      <g transform="translate(0 35)">
      <Sail path="M352 62C330 84 318 96 296 104S262 100 246 84C268 70 318 52 352 62" dur={96}><Steamer /></Sail>
      <Sail path="M318 292C336 306 352 322 372 330S402 300 390 280C366 262 332 268 318 292" dur={88} begin={30}><Steamer /></Sail>
      <Sail path="M584 196C604 206 618 196 610 180S588 176 584 196" dur={64}><Dhow /></Sail>
      <Sail path="M664 214C676 226 690 222 690 208S668 198 664 214" dur={70} begin={22}><Dhow /></Sail>
      <Sail path="M806 92C826 108 850 112 862 98S820 74 806 92" dur={90} begin={40}><Steamer /></Sail>
      <Sail path="M392 152C412 149 432 155 462 150S480 148 482 150C462 158 424 158 392 152" dur={110}>
        <Camel x={0} /><Camel x={-5.6} /><Camel x={-11.2} />
      </Sail>
      {/* A whale, south of Java: it comes up, and goes down again */}
      <g transform="translate(690 268)">
        <g>
          <path d="M0 2C-.6 -.6 -2.6 -1.8 -4.4 -1.9C-2.8 -3.4 -.8 -3.2 0 -1.6C.8 -3.2 2.8 -3.4 4.4 -1.9C2.6 -1.8 .6 -.6 0 2" fill="#16323f" />
          <animateTransform attributeName="transform" type="translate" values="0 5;0 5;0 0;0 0;0 5" keyTimes="0;.55;.66;.8;1" dur="13s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.55;.62;.84;1" dur="13s" repeatCount="indefinite" />
        </g>
        <path d="M-5 2.4q5 1.4 10 0" fill="none" stroke="#bfe0d8" strokeWidth=".6" opacity=".7" />
      </g>
      </g>
    </g>
  );
}

/** The ship that waits by the island, making smoke so that she can see it */
export const Itasca = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x + 13} ${y + 5})`} className="flight__itasca">
    <path d="M-5.6 0L6 -.6L4.8 1.8H-4.6z" fill="#f6ead2" />
    <path d="M-2.6 -1.7H2.4V-.3H-2.6z" fill="#fff8e6" />
    <path d="M-.9 -3.8H.7V-1.7H-.9z" fill="#e8b65c" />
    <Smoke x={0} y={-4.2} dark />
  </g>
);
