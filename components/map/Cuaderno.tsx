import type { ReactNode } from "react";

/** The open notebook on a dark table that holds the map */
export default function Cuaderno({ children }: { children: ReactNode }) {
  return (
    <main className="notebook">
      <div className="notebook__page">{children}</div>
    </main>
  );
}
