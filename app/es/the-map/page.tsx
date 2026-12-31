import MapRoute, { mapMetadata } from "@/components/map/MapRoute";
import SpanishMapTexts from "@/components/map/SpanishMapTexts";
import { checkMap } from "@/lib/es/check-map";

export const metadata = mapMetadata("es");

export default function TheMapPage() {
  checkMap();
  return <SpanishMapTexts><MapRoute /></SpanishMapTexts>;
}
