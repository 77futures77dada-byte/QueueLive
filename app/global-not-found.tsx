import "./globals.css";
import type { Metadata } from "next";
import { BigSos, Stop } from "@/components/Answer";
import { Logo, Picture } from "@/components/Signs";
import { onest } from "@/lib/fonts";
import { dictionaries, LOCALES } from "@/lib/i18n";

export const metadata: Metadata = { title: "404", robots: { index: false, follow: false } };

const NAMES = { et: "Eesti", ru: "Русский", en: "English" };

// The address is wrong, so the language is unknown: every line says it in all three.
export default function NotFound() {
  return (
    <html lang="et" className={onest.variable}>
      <body>
        <main className="wrap grid items-center gap-x-14 pt-6 pb-10 lg:grid-cols-2">
          <div className="path">
            <div className="head">
              <span className="station">
                <Logo size={44} />
              </span>
              <h1 className="text-[28px] leading-tight sm:text-[36px]">
                {LOCALES.map((lang) => (
                  <span key={lang} lang={lang} className="block">
                    {dictionaries[lang].notFound.title}
                  </span>
                ))}
              </h1>
            </div>
            {LOCALES.map((lang) => (
              <a key={lang} lang={lang} href={`/${lang}`} className="choice">
                <span className="station">{lang.toUpperCase()}</span>
                <span>
                  <strong>{dictionaries[lang].notFound.home}</strong>
                  <small>{NAMES[lang]}</small>
                </span>
              </a>
            ))}
            <Stop icon="call">
              <p className="mb-3 pt-2.5 font-semibold">Helista / Позвонить / Call</p>
              <BigSos label="" />
            </Stop>
          </div>
          <div>
            <Picture
              name="signpost_mobile"
              width={400}
              height={333}
              className="mx-auto mt-8 h-auto w-full max-w-[400px] lg:max-w-[520px]"
            />
          </div>
        </main>
      </body>
    </html>
  );
}
