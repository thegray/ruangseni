"use client";

import { Container, PillLink } from "@/components/ui";
import { useI18n } from "@/components/i18n";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <Container className="flex min-h-[80dvh] flex-col justify-center pt-32">
      <h1 className="text-5xl font-semibold tracking-tighter md:text-7xl">{t.notFound.title}</h1>
      <p className="mt-4 max-w-[44ch] text-lg text-ink-2">{t.notFound.text}</p>
      <div className="mt-10">
        <PillLink href="/collection" variant="ghost">
          {t.notFound.cta}
        </PillLink>
      </div>
    </Container>
  );
}
