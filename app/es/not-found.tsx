import type { Metadata } from "next";
import OffTheMap from "@/components/shared/OffTheMap";

export const metadata: Metadata = { title: "Fuera del mapa" };

export default function NotFound() {
  return <OffTheMap locale="es" />;
}
