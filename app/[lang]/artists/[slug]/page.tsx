import type { Metadata } from "next";
import { Link } from "@/components/i18n";
import { notFound } from "next/navigation";
import { ArrowLeft, SealCheck, Trophy } from "@phosphor-icons/react/dist/ssr";
import { getArtists, getCatalogue } from "@/lib/catalogue";
import { ArtistAvatar, ArtworkCard, Bezel, Container } from "@/components/ui";
import { FadeIn, LineReveal, Reveal } from "@/components/motion";
import { getI18n } from "@/lib/i18n-server";

// Artists and works come from /admin; changes show up within a minute.
export const revalidate = 60;

export async function generateStaticParams() {
  return (await getArtists()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: PageProps<"/[lang]/artists/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const artist = (await getArtists()).find((a) => a.slug === slug);
  if (!artist) return {};
  return { title: artist.name, description: artist.short };
}

export default async function ArtistPage(props: PageProps<"/[lang]/artists/[slug]">) {
  const { slug } = await props.params;
  const artist = (await getArtists()).find((a) => a.slug === slug);
  if (!artist) notFound();
  const aw = (await getCatalogue()).filter((w) => w.artist === artist.slug);
  const { t } = await getI18n();
  const p = t.artist;
  const [first, ...rest] = artist.name.split(" ");
  const born = [artist.bornPlace, artist.bornYear].filter(Boolean).join(", ");

  return (
    <>
      <Container className="pt-32 md:pt-36">
        <Link href="/artists" className="group inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft size={16} weight="light" className="transition-transform duration-500 ease-spring group-hover:-translate-x-1" />
          {p.back}
        </Link>

        <div className="mt-10 grid gap-12 md:grid-cols-12">
          <div className="md:col-span-8">
            <h1 className="text-6xl leading-[0.92] font-semibold tracking-[-0.045em] md:text-8xl lg:text-9xl">
              <LineReveal lines={[first, rest.join(" ")].filter(Boolean)} />
            </h1>
            <FadeIn delay={0.3}>
              <p className="mt-8 max-w-[48ch] text-xl leading-relaxed text-ink-2">{artist.short}</p>
            </FadeIn>
          </div>
          <FadeIn delay={0.2} className="md:col-span-4 md:pt-4">
            <Bezel className="max-w-[16rem] md:ml-auto" core="p-2">
              <ArtistAvatar
                artist={artist}
                className="aspect-[4/5] w-full rounded-[calc(1.75rem-0.875rem)] text-6xl"
              />
              {artist.memberSince && (
                <div className="flex items-center gap-2 px-3 pt-4 pb-2 text-sm">
                  <SealCheck size={18} weight="light" className="text-accent-text" />
                  <span>{p.memberSince(artist.memberSince)}</span>
                </div>
              )}
            </Bezel>
          </FadeIn>
        </div>
      </Container>

      <section className="py-24 md:py-32">
        <Container className="grid gap-16 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <h2 className="text-3xl font-semibold tracking-tighter md:text-4xl">{p.about}</h2>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink-2">
              {artist.bio.map((p, i) => (
                <p key={i} className="max-w-[62ch]">
                  {p}
                </p>
              ))}
            </div>
            <ul className="mt-8 flex flex-wrap gap-2">
              {artist.themes.map((t) => (
                <li key={t} className="rounded-full px-4 py-1.5 text-sm ring-1 ring-line-strong">
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="md:col-span-5">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-6 text-sm">
              <div>
                <dt className="text-muted">{p.discipline}</dt>
                <dd className="mt-1">{t.categories[artist.discipline]}</dd>
              </div>
              {born && (
                <div>
                  <dt className="text-muted">{p.born}</dt>
                  <dd className="mt-1">{born}</dd>
                </div>
              )}
              <div>
                <dt className="text-muted">{p.basedIn}</dt>
                <dd className="mt-1">
                  {artist.base}, {artist.province}
                </dd>
              </div>
              {artist.education && (
                <div>
                  <dt className="text-muted">{p.education}</dt>
                  <dd className="mt-1">{artist.education}</dd>
                </div>
              )}
            </dl>

            {artist.awards.length > 0 && (
            <>
            <h3 className="mt-14 text-lg font-semibold">{p.recognition}</h3>
            <ul className="mt-4 space-y-3">
              {artist.awards.map((a) => (
                <li key={a.detail} className="flex items-start gap-3">
                  <Trophy size={20} weight="light" className="mt-0.5 shrink-0 text-accent-text" />
                  <span>
                    <span className="font-medium">{a.title}</span>
                    <span className="text-muted">, {a.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
            </>
            )}

            {artist.exhibitions.length > 0 && (
            <>
            <h3 className="mt-14 text-lg font-semibold">{p.exhibitions}</h3>
            <ol className="mt-4 space-y-5">
              {artist.exhibitions.map((e) => (
                <li key={`${e.year}-${e.title}`} className="grid grid-cols-[4rem_1fr] gap-4">
                  <span className="font-mono text-sm text-muted">{e.year}</span>
                  <span>
                    <span className="font-medium">{e.title}</span>
                    <span className="text-muted"> ({p.kind[e.kind]})</span>
                    <span className="block text-sm text-muted">
                      {e.venue}
                      {e.note ? `. ${e.note}` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            </>
            )}
          </Reveal>
        </Container>
      </section>

      <section className="pb-24">
        <Container>
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tighter md:text-4xl">{p.works}</h2>
          </Reveal>
          <div className="mt-12 columns-1 gap-6 sm:columns-2 lg:columns-3">
            {aw.map((w, i) => (
              <Reveal key={w.slug} delay={(i % 3) * 0.05} className="mb-10 break-inside-avoid">
                <ArtworkCard work={w} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
