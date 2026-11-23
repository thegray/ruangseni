import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { dictionaries, hasLocale } from "./i18n";

/** Current locale and its dictionary, for Server Components and generateMetadata. */
export async function getI18n() {
  const l = await lang();
  if (!hasLocale(l)) notFound();
  return { lang: l, t: dictionaries[l] };
}
