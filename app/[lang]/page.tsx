import { Link } from "@/components/i18n";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { getArtists, getHome } from "@/lib/catalogue";
import { formatSize, categories } from "@/lib/data";
import { ArtistAvatar, Container, MediaImage, PillLink, WorkRail } from "@/components/ui";
import { FadeIn, Reveal } from "@/components/motion";
import { getI18n } from "@/lib/i18n-server";
import { Logo } from "@/components/logo";

const KBBI_RUANG = [
  { text: "sela-sela antara dua (deret) tiang atau antara empat tiang" },
  { field: "Fis", text: "rongga yang berbatas atau terlingkung oleh bidang" },
  { field: "Fis", text: "rongga yang tidak berbatas, tempat segala yang ada" },
];

// Artworks come from /admin; changes show up within a minute.
export const revalidate = 60;

export default async function Home() {
  const { t } = await getI18n();
  const h = t.home;
  const [artists, { works, hero, curatorsPick }] = await Promise.all([getArtists(), getHome()]);
  const focus = artists.at(0);
  const focusBorn = [focus?.bornPlace, focus?.bornYear].filter(Boolean).join(", ");
  const strip = works.filter((w) => w.artist === focus?.slug && w.slug !== hero?.slug).slice(0, 7);
  const newArrivals = works.filter((w) => !w.sold).slice(-6).reverse();
  const recentlySold = works.filter((w) => w.sold);
  const artistNames = Object.fromEntries(works.map((w) => [w.artist, w.artistName]));

  return (
    <>
      {/* Hero: brand left, featured painting right */}
      <section className="pt-28 md:pt-24">
        <Container className="grid min-h-[calc(100dvh-6rem)] items-center gap-12 py-8 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-6 lg:col-span-7">
            <FadeIn>
              <div className="text-5xl md:text-6xl lg:text-[5.5rem]">
                <Logo stacked />
              </div>
            </FadeIn>
            <FadeIn delay={0.35}>
              <h1 className="mt-10 text-2xl font-semibold tracking-tight text-balance lg:text-3xl">
                {h.headline}
              </h1>
              <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-ink-2">
                {h.tagline}
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <PillLink href="/register" variant="accent">
                  {h.apply}
                </PillLink>
                <PillLink href="/artists" variant="ghost">
                  {h.meet}
                </PillLink>
              </div>
            </FadeIn>
          </div>

          {hero && (
          <FadeIn delay={0.2} className="md:col-span-6 lg:col-span-5">
            <Link href={`/collection/${hero.slug}`} className="group block">
              <div className="relative overflow-hidden bg-surface-2 shadow-soft">
                <MediaImage
                  src={hero.image}
                  srcSet={hero.imageSet}
                  alt={`${hero.title}, ${hero.medium.toLowerCase()}, ${t.common.by(hero.artistName)}`}
                  width={hero.pixels.w}
                  height={hero.pixels.h}
                  priority
                  sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
                  className="max-h-[72dvh] w-full object-cover transition-transform duration-[1400ms] ease-spring group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-3 flex justify-between gap-4 text-sm">
                <p>
                  <span className="font-medium">{hero.title}</span>
                  <span className="text-muted">, {hero.artistName}</span>
                </p>
                <p className="font-mono text-xs text-muted">{formatSize(hero)}</p>
              </div>
            </Link>
          </FadeIn>
          )}
        </Container>
      </section>

      {/* Why "ruang": the three spaces artists lack */}
      <section className="py-24 md:py-32">
        <Container>
          <Reveal>
            <p className="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">{h.whyRuangKicker}</p>

            {/* Dictionary entry for "ruang", quoted from KBBI; sense 3 is the one Ruang20 stands for. */}
            <figure className="mt-8 max-w-3xl">
              <p className="font-heading text-5xl font-normal tracking-tight md:text-7xl">
                ru<span className="text-accent-text">·</span>ang
              </p>
              <ol className="mt-5 flex flex-col gap-3">
                {KBBI_RUANG.map((d, i) => {
                  const main = i === KBBI_RUANG.length - 1;
                  return (
                    <li
                      key={i}
                      // The sense Ruang20 stands for: a gold rule on the left, pulled out so the numbers stay aligned.
                      className={`flex gap-4 leading-snug ${main ? "-ml-[18px] border-l-2 border-accent-text py-1 pl-4 text-ink" : "text-muted"}`}
                    >
                      <span className={`w-4 shrink-0 font-mono text-sm leading-[inherit] ${main ? "font-bold text-accent-text" : ""}`}>{i + 1}</span>
                      <span className={main ? "text-lg font-medium md:text-xl" : ""}>
                        <abbr title="nomina" className="mr-1.5 text-accent-text italic no-underline">n</abbr>
                        {d.field && <abbr title="fisika" className="mr-1.5 text-accent-text italic no-underline">{d.field}</abbr>}
                        {d.text}
                        {h.kbbiGloss[i] && <span className="mt-0.5 block text-sm text-muted italic">{h.kbbiGloss[i]}</span>}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </figure>

            {/* What Ruang20 is, read from sense 3. */}
            <div className="mt-14 max-w-[62ch] space-y-4 text-lg leading-relaxed text-ink-2">
              {h.whatIs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <h2 className="mt-20 text-2xl font-medium tracking-tight italic md:text-3xl">
              &ldquo;{h.whyRuangTitle}&rdquo;
            </h2>
            <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-2">
              {h.whyRuangText}
            </p>
          </Reveal>
          <ol className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
            {h.spaces.map((s, i) => (
              <Reveal as="li" key={s.verb} delay={i * 0.08} className="border-t border-line-strong pt-6">
                <p className="font-mono text-xs text-muted">0{i + 1}</p>
                <p className="mt-3 font-heading text-4xl font-semibold tracking-tighter md:text-5xl">{s.verb}</p>
                <p className="mt-4 max-w-[34ch] leading-relaxed text-ink-2">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {/* Artist in focus: editorial split with a horizontal strip */}
      {focus && (
      <section className="py-24 md:py-36">
        <Container className="grid gap-12 md:grid-cols-12">
          <Reveal className="md:col-span-4">
            <p className="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">{h.inFocus}</p>
            <div className="mt-6 flex items-center gap-4">
              <ArtistAvatar artist={focus} className="size-16 rounded-full grayscale" />
              <div>
                <h2 className="text-4xl font-semibold tracking-tighter md:text-5xl">{focus.name}</h2>
              </div>
            </div>
            <p className="mt-6 max-w-[40ch] leading-relaxed text-ink-2">{focus.short}</p>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-muted">{h.basedIn}</dt>
                <dd>{focus.base}</dd>
              </div>
              {focusBorn && (
                <div>
                  <dt className="text-muted">{h.born}</dt>
                  <dd>{focusBorn}</dd>
                </div>
              )}
              {focus.education && (
                <div className="col-span-2">
                  <dt className="text-muted">{h.studiedAt}</dt>
                  <dd>{focus.education}</dd>
                </div>
              )}
            </dl>
            <Link
              href={`/artists/${focus.slug}`}
              className="group mt-10 inline-flex items-center gap-2 text-sm font-medium"
            >
              {h.readProfile}
              <ArrowRight size={16} weight="light" className="transition-transform duration-500 ease-spring group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <Reveal delay={0.1} className="min-w-0 md:col-span-8">
            <WorkRail works={strip} />
          </Reveal>
        </Container>
      </section>
      )}

      {/* Member artists */}
      <section className="py-16 md:py-24">
        <Container>
          <Reveal className="flex items-end justify-between gap-6">
            <h2 className="text-3xl font-semibold tracking-tighter md:text-4xl">{h.first20}</h2>
            <Link href="/artists" className="text-sm font-medium whitespace-nowrap text-muted hover:text-accent-text">
              {t.common.viewAll}
            </Link>
          </Reveal>
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {artists.map((a, i) => {
              const cover = works.find((w) => w.artist === a.slug);
              return (
                <Reveal as="li" key={a.slug} delay={(i % 3) * 0.05}>
                  <Link href={`/artists/${a.slug}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
                      {cover && (
                        <MediaImage
                          src={cover.image}
                          srcSet={cover.imageSet}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-[1200ms] ease-spring group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <ArtistAvatar artist={a} className="size-10 shrink-0 rounded-full text-sm" />
                      <div>
                        <p className="font-medium tracking-tight">{a.name}</p>
                        <p className="text-sm text-muted">
                          {t.categories[a.discipline]}, {a.base}
                        </p>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* Curated rows of work */}
      <section className="py-16 md:py-24">
        <Container className="space-y-20 md:space-y-28">
          {newArrivals.length > 0 && (
            <Reveal>
              <WorkRail title={h.newArrivals} works={newArrivals} artistNames={artistNames} href="/collection" />
            </Reveal>
          )}
          {curatorsPick.length > 0 && (
            <Reveal>
              <WorkRail title={h.curatorsPick} works={curatorsPick} artistNames={artistNames} href="/collection" />
            </Reveal>
          )}
        </Container>
      </section>

      {/* Browse by category and size */}
      <section className="py-24 md:py-32">
        <Container>
          <Reveal>
            <h2 className="text-4xl font-semibold tracking-tighter md:text-6xl">{h.browse}</h2>
          </Reveal>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((c, i) => {
              const inCategory = works.filter((w) => w.category === c);
              const cover = inCategory[0];
              return (
                <Reveal as="li" key={c} delay={(i % 5) * 0.05}>
                  <Link
                    href={cover ? `/collection?category=${encodeURIComponent(c)}` : "/register"}
                    className="group relative flex min-h-48 flex-col justify-end overflow-hidden rounded-[1.75rem] p-6 ring-1 ring-line transition-transform duration-500 ease-spring active:scale-[0.99]"
                  >
                    {cover && (
                      <>
                        <MediaImage src={cover.image} srcSet={cover.imageSet} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-[1200ms] ease-spring group-hover:scale-105" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-black/0" />
                      </>
                    )}
                    <span className={`relative font-heading text-2xl font-semibold tracking-tight ${cover ? "text-[#fdf8ef]" : ""}`}>{t.categories[c]}</span>
                    <span className={`relative text-sm ${cover ? "text-white/75" : "text-muted group-hover:text-accent-text"}`}>
                      {cover ? t.common.works(inCategory.length) : h.openForSubmissions}
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
          <Reveal className="mt-10 flex flex-wrap items-center gap-3">
            <span className="mr-2 text-sm text-muted">{h.bySize}</span>
            {(["Small", "Medium", "Large"] as const).map((size) => (
              <Link
                key={size}
                href={`/collection?size=${size}`}
                className="rounded-xl px-5 py-2.5 text-sm ring-1 ring-line-strong transition-colors duration-500 ease-spring hover:bg-ink/[0.04]"
              >
                {t.sizes[size]} <span className="text-muted">{t.sizeRanges[size]}</span>
              </Link>
            ))}
          </Reveal>
        </Container>
      </section>

      {/* Recently sold */}
      {recentlySold.length > 0 && (
        <section className="py-16 md:py-24">
          <Container>
            <Reveal>
              <WorkRail title={h.recentlySold} works={recentlySold} artistNames={artistNames} />
            </Reveal>
          </Container>
        </section>
      )}

      {/* Joining */}
      <section className="py-24 md:py-32">
        <Container>
          <Reveal>
            <p className="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">{h.joiningKicker}</p>
            <h2 className="mt-4 max-w-[20ch] text-4xl font-semibold tracking-tighter md:text-6xl">
              {h.joiningTitle}
            </h2>
          </Reveal>
          <ol className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
            {h.steps.map((s, i) => (
              <Reveal as="li" key={s.verb} delay={i * 0.08} className="border-t border-line-strong pt-6">
                <p className="font-heading text-5xl font-semibold tracking-tighter md:text-6xl">{s.verb}</p>
                <p className="mt-4 max-w-[34ch] leading-relaxed text-ink-2">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

    </>
  );
}
