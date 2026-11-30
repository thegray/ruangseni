import type { Metadata } from "next";
import { Link } from "@/components/i18n";
import { ArrowRight, CalendarBlank } from "@phosphor-icons/react/dist/ssr";
import { openCall } from "@/lib/data";
import { Bezel, Container } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.about.metaTitle, description: t.about.metaDescription };
}

export default async function AboutPage() {
  const { t } = await getI18n();
  const oc = t.openCall;
  return (
    <div className="pt-16">
      {/* What this is */}
      <section className="py-24 md:py-32">
        <Container>
          <Reveal>
            <h1 className="max-w-[24ch] text-4xl leading-[1.1] font-semibold tracking-tighter text-balance md:text-6xl">
              {t.about.title}
            </h1>
            <p className="mt-8 max-w-[60ch] text-lg leading-relaxed text-ink-2">
              {t.about.text}
            </p>
          </Reveal>
          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {t.about.cards.map((c, i) => (
              <Reveal key={c.who} delay={i * 0.08}>
                <Bezel className="h-full" core="flex h-full flex-col p-8 md:p-10">
                  <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{c.who}</h2>
                  <ul className="mt-6 flex-1 space-y-3 text-ink-2">
                    {c.points.map((pt) => (
                      <li key={pt} className="border-t border-line pt-3">
                        {pt}
                      </li>
                    ))}
                  </ul>
                  {c.href && (
                    <Link href={c.href} className="group mt-8 inline-flex items-center gap-2 text-sm font-medium">
                      {c.link}
                      <ArrowRight size={16} weight="light" className="transition-transform duration-500 ease-spring group-hover:translate-x-1" />
                    </Link>
                  )}
                </Bezel>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Open call */}
      <section className="py-12 md:py-16">
        <Container>
          <Reveal>
            <Bezel core="grid gap-10 bg-accent! p-8 text-accent-ink md:grid-cols-12 md:p-14">
              <div className="md:col-span-7">
                <p className="text-[11px] font-medium tracking-[0.2em] uppercase opacity-80">{t.about.openCallKicker}</p>
                <h2 className="mt-4 text-4xl leading-[1.05] font-semibold tracking-tighter md:text-6xl">{oc.title}</h2>
                <p className="mt-6 max-w-[46ch] text-lg leading-relaxed opacity-90">{oc.summary}</p>
                <div className="mt-10">
                  <Link
                    href="/register"
                    className="group inline-flex items-center gap-3 rounded-xl bg-accent-ink py-2 pr-2 pl-6 text-[15px] font-medium whitespace-nowrap text-accent transition-transform duration-500 ease-spring active:scale-[0.98]"
                  >
                    {t.about.applyNow}
                    <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-ink transition-transform duration-500 ease-spring group-hover:translate-x-1">
                      <ArrowRight size={16} weight="light" />
                    </span>
                  </Link>
                </div>
              </div>
              <dl className="grid content-end gap-6 md:col-span-5">
                <div className="flex items-center gap-4">
                  <CalendarBlank size={36} weight="light" className="shrink-0" />
                  <div>
                    <dt className="text-sm opacity-75">{t.about.closes}</dt>
                    <dd className="text-2xl font-semibold tracking-tight">
                      <time dateTime={openCall.deadline}>{oc.deadlineLabel}</time>
                    </dd>
                  </div>
                </div>
                {[oc.exhibition, oc.selection, oc.fee].map((fact) => (
                  <dd key={fact} className="border-t border-current/20 pt-4">
                    {fact}
                  </dd>
                ))}
              </dl>
            </Bezel>
          </Reveal>
        </Container>
      </section>

    </div>
  );
}
