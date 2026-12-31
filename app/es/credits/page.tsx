import CreditsRoute, { creditsMetadata } from "@/components/credits/CreditsRoute";

export const metadata = creditsMetadata("es");

export default function CreditsPage() {
  return <CreditsRoute locale="es" />;
}
