import EpilogueRoute, { epilogueMetadata } from "@/components/epilogue/EpilogueRoute";

export const metadata = epilogueMetadata("es");

export default function RefugeEpiloguePage() {
  return <EpilogueRoute locale="es" />;
}
