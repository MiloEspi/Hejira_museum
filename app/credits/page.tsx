import CreditsRoute, { creditsMetadata } from "@/components/credits/CreditsRoute";

export const metadata = creditsMetadata("en");

export default function CreditsPage() {
  return <CreditsRoute locale="en" />;
}
