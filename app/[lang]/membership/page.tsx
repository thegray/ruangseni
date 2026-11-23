import type { Metadata } from "next";
import Image from "next/image";
import { Certificate, Plus, Scales, UsersThree } from "@phosphor-icons/react/dist/ssr";
import { Bezel, Container, PillLink } from "@/components/ui";
import { FadeIn, LineReveal, Reveal } from "@/components/motion";
import { getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.membership.metaTitle, description: t.membership.metaDescription };
}

const icons = { legal: Scales, ip: Certificate, association: UsersThree };

export default async function MembershipPage() {
  const { t } = await getI18n();
  const m = t.membership;
  const pillars = m.pillars.map((p) => ({ ...p, icon: icons[p.id as keyof typeof icons] }));
  const faqs = m.faqs;
  return (
    <>
      <Container className="grid gap-12 pt-36 md:grid-cols-12 md:pt-40">
        <div className="md:col-span-7">
          <h1 className="text-5xl leading-[0.95] font-semibold tracking-tighter md:text-7xl">
            <LineReveal lines={m.title} />
          </h1>
          <FadeIn delay={0.3}>
            <p className="mt-8 max-w-[46ch] text-lg leading-relaxed text-ink-2">
              {m.text}
            </p>
            <div className="mt-10">
              <PillLink href="/register" variant="accent">
                {m.apply}
              </PillLink>
            </div>
          </FadeIn>
        </div>
        <FadeIn delay={0.15} className="relative hidden aspect-[4/5] md:col-span-5 md:block">
          <Image
            src="/artists/eric-pradana/p07.jpg"
            alt={m.imageAlt}
            fill
            priority
            sizes="40vw"
            className="object-cover"
          />
        </FadeIn>
      </Container>

      <section className="py-24 md:py-36">
        <Container className="space-y-6">
          {pillars.map((p, i) => {
            const Icon = p.icon;
            return (
              <Reveal key={p.id} delay={i * 0.04}>
                <section id={p.id} className="scroll-mt-28">
                  <Bezel core="grid gap-10 p-8 md:grid-cols-12 md:p-12">
                    <div className="md:col-span-5">
                      <span className="flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent-text">
                        <Icon size={24} weight="light" />
                      </span>
                      <h2 className="mt-8 text-3xl font-semibold tracking-tighter md:text-5xl">{p.title}</h2>
                      <p className="mt-6 max-w-[40ch] leading-relaxed text-ink-2">{p.lead}</p>
                    </div>
                    <ul className="grid content-start gap-3 sm:grid-cols-2 md:col-span-7">
                      {p.items.map((item) => (
                        <li key={item} className="rounded-2xl bg-bg p-5 leading-snug ring-1 ring-line">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </Bezel>
                </section>
              </Reveal>
            );
          })}
        </Container>
      </section>

      <section className="pb-24 md:pb-36">
        <Container className="grid gap-12 md:grid-cols-12">
          <Reveal className="md:col-span-4">
            <h2 className="text-4xl font-semibold tracking-tighter md:text-5xl">{m.faqTitle}</h2>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-8">
            <div className="divide-y divide-line border-y border-line">
              {faqs.map((f) => (
                <details key={f.q} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-line-strong transition-transform duration-500 ease-spring group-open:rotate-45">
                      <Plus size={16} weight="light" />
                    </span>
                  </summary>
                  <p className="mt-4 max-w-[62ch] leading-relaxed text-ink-2">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
