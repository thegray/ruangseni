import { notFound } from "next/navigation";

// Unknown paths render the localized not-found page inside the [lang] layout.
export default function CatchAll() {
  notFound();
}
