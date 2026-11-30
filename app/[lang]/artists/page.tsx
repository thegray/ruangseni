import type { Metadata } from "next";
import { Link } from "@/components/i18n";
import { ArrowUpRight, Plus } from "@phosphor-icons/react/dist/ssr";
import { getArtists, getCatalogue } from "@/lib/catalogue";
import { ArtistAvatar, Container, MediaImage } from "@/components/ui";
import { FadeIn, LineReveal, Reveal } from "@/components/motion";
import { getI18n } from "@/lib/i18n-server";

// Artists and works come from /admin; changes show up within a minute.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.artists.metaTitle, description: t.artists.metaDescription };
}

export default async function ArtistsPage() {
  const { t } = await getI18n();
  const [artists, works] = await Promise.all([getArtists(), getCatalogue()]);
  return (
    <Container className="pt-36 pb-24 md:pt-40">
      <h1 className="text-5xl font-semibold tracking-tighter md:text-7xl">
        <LineReveal lines={[t.artists.title]} />
      </h1>
      <FadeIn delay={0.2}>
        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-ink-2">
          {t.artists.text}
        </p>
      </FadeIn>

      <ul className="mt-16 grid gap-6 md:grid-cols-2">
        {artists.map((a) => {
          const aw = works.filter((w) => w.artist === a.slug);
          return (
            <Reveal as="li" key={a.slug}>
              <Link
                href={`/artists/${a.slug}`}
                className="group block rounded-[1.75rem] bg-ink/[0.03] p-1.5 ring-1 ring-line transition-transform duration-700 ease-spring active:scale-[0.99]"
              >
                <div className="overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-surface">
                  <div className="grid grid-cols-3 gap-px bg-line">
                    {aw.slice(0, 3).map((w) => (
                      <div key={w.slug} className="relative aspect-[3/4] overflow-hidden">
                        <MediaImage
                          src={w.image}
                          srcSet={w.imageSet}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 16vw, 33vw"
                          className="object-cover transition-transform duration-[1200ms] ease-spring group-hover:scale-105"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 p-6 md:p-8">
                    <ArtistAvatar artist={a} className="size-14 shrink-0 rounded-full text-xl grayscale" />
                    <div className="flex-1">
                      <h2 className="text-2xl font-semibold tracking-tight">{a.name}</h2>
                      <p className="text-sm text-muted">
                        {t.categories[a.discipline]}, {a.base}. {t.common.works(aw.length)}
                      </p>
                    </div>
                    <span className="flex size-10 items-center justify-center rounded-lg bg-ink/[0.06] transition-transform duration-500 ease-spring group-hover:translate-x-1 group-hover:-translate-y-px">
                      <ArrowUpRight size={18} weight="light" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          );
        })}

        <Reveal as="li" delay={0.08}>
          <Link
            href="/register"
            className="group flex h-full min-h-[22rem] flex-col justify-between rounded-[1.75rem] border border-dashed border-line-strong p-8 transition-colors duration-700 ease-spring hover:border-accent hover:bg-accent-soft md:p-10"
          >
            <span className="flex size-12 items-center justify-center rounded-lg bg-accent text-accent-ink transition-transform duration-500 ease-spring group-hover:rotate-90">
              <Plus size={20} weight="light" />
            </span>
            <div>
              <p className="font-heading text-3xl font-semibold tracking-tight">{t.artists.ctaTitle}</p>
              <p className="mt-3 max-w-[40ch] leading-relaxed text-ink-2">
                {t.artists.ctaText}
              </p>
            </div>
          </Link>
        </Reveal>
      </ul>
    </Container>
  );
}
