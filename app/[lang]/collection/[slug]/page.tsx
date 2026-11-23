import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/components/i18n";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, SealCheck, HourglassMedium } from "@phosphor-icons/react/dist/ssr";
import { formatSize, getArtist, getWork, works, worksBy } from "@/lib/data";
import { ArtworkCard, Bezel, Container, PillLink } from "@/components/ui";
import { FadeIn, Reveal } from "@/components/motion";
import { getI18n } from "@/lib/i18n-server";

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata(props: PageProps<"/[lang]/collection/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const work = getWork(slug);
  if (!work) return {};
  const artist = getArtist(work.artist);
  return { title: `${work.title}, ${artist?.name}`, description: `${work.medium}, ${formatSize(work)}.` };
}

export default async function WorkPage(props: PageProps<"/[lang]/collection/[slug]">) {
  const { slug } = await props.params;
  const work = getWork(slug);
  if (!work) notFound();
  const artist = getArtist(work.artist)!;
  const { t } = await getI18n();
  const p = t.work;
  const rights = p.rights;

  const index = works.findIndex((w) => w.slug === work.slug);
  const prev = works[(index - 1 + works.length) % works.length];
  const next = works[(index + 1) % works.length];
  const more = worksBy(artist.slug)
    .filter((w) => w.slug !== work.slug)
    .slice(0, 3);

  return (
    <>
      <Container className="pt-32 pb-16 md:pt-36">
        <Link href="/collection" className="group inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft size={16} weight="light" className="transition-transform duration-500 ease-spring group-hover:-translate-x-1" />
          {p.back}
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <FadeIn className="lg:col-span-7">
            <div className="flex justify-center bg-surface-2 p-6 md:p-12">
              <Image
                src={work.image}
                alt={`${work.title}, ${work.medium.toLowerCase()}, ${t.common.by(artist.name)}`}
                width={work.pixels.w}
                height={work.pixels.h}
                priority
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="h-auto max-h-[78dvh] w-auto shadow-soft"
              />
            </div>
          </FadeIn>

          <FadeIn delay={0.15} className="lg:col-span-5 lg:pt-6">
            <Link href={`/artists/${artist.slug}`} className="text-sm text-muted hover:text-accent-text">
              {artist.name}
            </Link>
            <h1 className="mt-2 text-4xl leading-[1.05] font-semibold tracking-tighter md:text-5xl">{work.title}</h1>
            {work.sold && <p className="mt-3 text-sm font-medium text-accent-text">{t.common.sold}</p>}
            {work.originalTitle && (
              <p className="mt-2 text-lg text-muted italic">{work.originalTitle}</p>
            )}

            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-line pt-6 text-sm">
              <div>
                <dt className="text-muted">{p.medium}</dt>
                <dd className="mt-1">{work.medium}</dd>
              </div>
              <div>
                <dt className="text-muted">{p.dimensions}</dt>
                <dd className="mt-1 font-mono">{formatSize(work)}</dd>
              </div>
            </dl>

            <Bezel className="mt-10" core="flex items-start gap-4 p-6">
              {work.ipStatus === "In process" ? (
                <HourglassMedium size={28} weight="light" className="shrink-0 text-muted" />
              ) : (
                <SealCheck size={28} weight="light" className="shrink-0 text-accent-text" />
              )}
              <div>
                <p className="font-medium">{rights[work.ipStatus].title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{rights[work.ipStatus].text}</p>
              </div>
            </Bezel>

            <div className="mt-10">
              <PillLink
                href={`mailto:hello@ruang20.com?subject=${encodeURIComponent(`${work.sold ? p.subjectSimilar : p.subjectEnquiry}: ${work.title}, ${artist.name}`)}`}
              >
                {work.sold ? p.askSimilar : p.enquire}
              </PillLink>
              <p className="mt-3 text-xs text-muted">{p.enquiryNote}</p>
            </div>

            <nav aria-label={p.otherWorks} className="mt-14 flex justify-between gap-4 border-t border-line pt-6 text-sm">
              <Link href={`/collection/${prev.slug}`} className="group flex items-center gap-2 text-muted hover:text-ink">
                <ArrowLeft size={16} weight="light" className="transition-transform duration-500 ease-spring group-hover:-translate-x-1" />
                <span className="line-clamp-1">{prev.title}</span>
              </Link>
              <Link href={`/collection/${next.slug}`} className="group flex items-center gap-2 text-right text-muted hover:text-ink">
                <span className="line-clamp-1">{next.title}</span>
                <ArrowRight size={16} weight="light" className="transition-transform duration-500 ease-spring group-hover:translate-x-1" />
              </Link>
            </nav>
          </FadeIn>
        </div>
      </Container>

      {more.length > 0 && (
        <section className="py-24">
          <Container>
            <Reveal>
              <h2 className="text-3xl font-semibold tracking-tighter md:text-4xl">{p.moreBy(artist.name)}</h2>
            </Reveal>
            <div className="mt-10 grid items-start gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((w, i) => (
                <Reveal key={w.slug} delay={i * 0.06}>
                  <ArtworkCard work={w} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
