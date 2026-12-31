import EpilogueRoute, { epilogueMetadata } from "@/components/epilogue/EpilogueRoute";

export const metadata = epilogueMetadata("en");

export default function RefugeEpiloguePage() {
  return <EpilogueRoute locale="en" />;
}
