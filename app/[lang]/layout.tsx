import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Geist_Mono, Plus_Jakarta_Sans, Ubuntu, Yatra_One } from "next/font/google";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { LocaleProvider } from "@/components/i18n";
import { hasLocale, locales } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import "../globals.css";

// Body copy.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
});

// Headings. Ubuntu has no 600, so font-semibold headings render at 700.
const ubuntu = Ubuntu({
  variable: "--font-ubuntu",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Wordmark face: Latin drawn with the brush logic of Devanagari calligraphy.
const yatra = Yatra_One({
  variable: "--font-yatra",
  subsets: ["latin"],
  weight: "400",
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
      className={`${jakarta.variable} ${ubuntu.variable} ${geistMono.variable} ${yatra.variable} h-full antialiased`}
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
        </LocaleProvider>
      </body>
    </html>
  );
}
