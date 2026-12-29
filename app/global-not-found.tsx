import "./globals.css";
import type { Metadata } from "next";
import { BigSos } from "@/components/Answer";
import { Picture } from "@/components/Signs";
import { onest } from "@/lib/fonts";
import { dictionaries, LOCALES } from "@/lib/i18n";

export const metadata: Metadata = { title: "404", robots: { index: false, follow: false } };

// The address is wrong, so the language is unknown: say it in all three.
export default function NotFound() {
  return (
    <html lang="et" className={onest.variable}>
      <body>
        <main className="mx-auto grid max-w-xl gap-6 p-4 py-8">
          <h1 className="title">404</h1>
          {LOCALES.map((lang) => (
            <a key={lang} lang={lang} href={`/${lang}`} className="btn btn-line flex-col gap-0">
              {dictionaries[lang].notFound.title}
              <span className="text-lg font-semibold text-accent">
                {dictionaries[lang].notFound.home}
              </span>
            </a>
          ))}
          <BigSos label={LOCALES.map((l) => dictionaries[l].call).join(" · ")} />
          <Picture name="signpost_mobile" width={480} height={400} className="mx-auto h-auto w-full" />
        </main>
      </body>
    </html>
  );
}
