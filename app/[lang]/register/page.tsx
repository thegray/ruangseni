import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { FadeIn, LineReveal } from "@/components/motion";
import { getI18n } from "@/lib/i18n-server";
import { RegisterForm } from "./register-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.register.metaTitle, description: t.register.metaDescription };
}

export default async function RegisterPage() {
  const { t } = await getI18n();
  return (
    <Container className="grid gap-12 pt-36 pb-12 md:pt-40 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-32">
          <h1 className="text-5xl leading-[0.95] font-semibold tracking-tighter md:text-6xl">
            <LineReveal lines={t.register.title} />
          </h1>
          <FadeIn delay={0.25}>
            <p className="mt-6 max-w-[40ch] leading-relaxed text-ink-2">{t.register.text}</p>
            <p className="mt-6 max-w-[40ch] text-sm leading-relaxed text-muted">{t.register.privacy}</p>
          </FadeIn>
        </div>
      </div>
      <FadeIn delay={0.15} className="lg:col-span-8">
        <RegisterForm />
      </FadeIn>
    </Container>
  );
}
