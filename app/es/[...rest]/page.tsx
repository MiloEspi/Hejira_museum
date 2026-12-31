import { notFound } from "next/navigation";

/** Any other address under /es, so that its 404 is in Spanish too */
export default function NoSuchPage() {
  notFound();
}
