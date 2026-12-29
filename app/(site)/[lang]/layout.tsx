import "../../globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MapSlot from "@/components/MapSlot";
import Offline from "@/components/Offline";
import { Bar, Languages } from "@/components/Shell";
import { Logo } from "@/components/Signs";
import { onest } from "@/lib/fonts";
import { HOSPITAL_LIST, toRow } from "@/lib/hospitals";
import { dictionaries, isLocale, LOCALES } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1716" },
  ],
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = dictionaries[lang];
  return {
    title: { default: t.title, template: `%s · ${t.brand}` },
    description: t.description,
    // Closed to search engines until a doctor has reviewed the texts.
    robots: { index: false, follow: false },
    formatDetection: { telephone: false },
  };
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];

  return (
    <html lang={lang} className={onest.variable}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[2000] focus:rounded-xl focus:bg-surface focus:p-4"
        >
          {t.skip}
        </a>
        <header className="top wrap no-print">
          <Link href={`/${lang}`} className="brand">
            <Logo />
            <span className="max-w-[9.5em]">{t.brand}</span>
          </Link>
          <Languages lang={lang} label={t.language} />
        </header>
        <aside className="proto">
          <div className="wrap">
            <Link
              href={`/${lang}/about`}
              className="block py-1.5 underline decoration-2 underline-offset-4"
            >
              {t.proto}
            </Link>
          </div>
        </aside>
        <main id="main" className="stage wrap">
          {children}
          <MapSlot
            lang={lang}
            rows={HOSPITAL_LIST.map((h) => toRow(h, lang))}
            text={{ ...t.map, details: t.answer.details }}
          />
        </main>
        <Bar lang={lang} labels={{ ...t.nav, call: t.call }} />
        <Offline lang={lang} />
      </body>
    </html>
  );
}
