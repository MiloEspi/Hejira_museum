import type { Metadata } from "next";
import OffTheMap from "@/components/shared/OffTheMap";

export const metadata: Metadata = { title: "Off the map" };

export default function NotFound() {
  return <OffTheMap locale="en" />;
}
