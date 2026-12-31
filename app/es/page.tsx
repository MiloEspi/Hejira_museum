import type { Metadata } from "next";
import UmbralScene from "@/components/umbral/UmbralScene";
import { alternatesFor } from "@/lib/i18n";

export const metadata: Metadata = { alternates: alternatesFor("es", "/") };

export default function UmbralPage() {
  return <UmbralScene />;
}
