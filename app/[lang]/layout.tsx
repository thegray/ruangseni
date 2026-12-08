import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Barlow, Geist_Mono, Ubuntu } from "next/font/google";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { LocaleProvider } from "@/components/i18n";
import { hasLocale, locales } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import "../globals.css";

// Headings and body copy. Barlow is not a variable font, so each weight the site uses is listed.
const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

// The RUANG20 wordmark in the logo only.
const ubuntu = Ubuntu({
  variable: "--font-ubuntu",
  subsets: ["latin"],
  weight: "700",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    title: { default: "Ruang20", template: "%s | Ruang20" },
    description: t.site.description,
    openGraph: { locale: lang === "id" ? "id_ID" : "en_US" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      className={`${barlow.variable} ${ubuntu.variable} ${geistMono.variable} h-full antialiased`}
      // The inline script below sets data-theme before hydration.
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)})()`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <LocaleProvider lang={lang}>
          <div className="grain" aria-hidden />
          <SiteNav />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          {/* Vercel hosts only dev now (VERCEL is set there), so this never shows on prod. */}
          {process.env.VERCEL && (
            <p className="w-full bg-red-600 py-2 text-center text-xs font-semibold tracking-widest text-white uppercase">
              Dev env
            </p>
          )}
        </LocaleProvider>
      </body>
    </html>
  );
}
