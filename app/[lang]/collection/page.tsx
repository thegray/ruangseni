import type { Metadata } from "next";
import { categories, sizeClass, type Discipline, type SizeClass } from "@/lib/data";
import { Container } from "@/components/ui";
import { CollectionGrid } from "@/components/collection-grid";
import { FadeIn, LineReveal } from "@/components/motion";
import { getCatalogue } from "@/lib/catalogue";
import { getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.collection.metaTitle, description: t.collection.metaDescription };
}

const sizes: SizeClass[] = ["Small", "Medium", "Large"];

export default async function CollectionPage(props: PageProps<"/[lang]/collection">) {
  const { size, category } = await props.searchParams;
  // Only accept known values from the URL; anything else falls back to "All".
  const initialSize = sizes.find((s) => s === size) ?? "All";
  const initialCategory = categories.find((c) => c === category) ?? ("All" as const);
  const works = await getCatalogue();
  const sizeOf = Object.fromEntries(works.map((w) => [w.slug, sizeClass(w)]));
  const artistNames = Object.fromEntries(works.map((w) => [w.artist, w.artistName]));
  const { t } = await getI18n();

  return (
    <Container className="pt-36 pb-24 md:pt-40">
      <h1 className="text-5xl font-semibold tracking-tighter md:text-7xl">
        <LineReveal lines={[t.collection.title]} />
      </h1>
      <FadeIn delay={0.2}>
        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-ink-2">
          {t.collection.text}
        </p>
      </FadeIn>
      <div className="mt-16">
        <CollectionGrid
          // Remount when the URL filter changes so client state picks up the new initial values.
          key={`${initialSize}-${initialCategory}`}
          works={works}
          sizeOf={sizeOf}
          artistNames={artistNames}
          categories={categories}
          initialSize={initialSize}
          initialCategory={initialCategory as "All" | Discipline}
        />
      </div>
    </Container>
  );
}
