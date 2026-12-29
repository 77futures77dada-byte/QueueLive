import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Answer, { Head, Sources, Stop } from "@/components/Answer";
import { Icon, Picture } from "@/components/Signs";
import { SOURCES } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/1220">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: dictionaries[lang].unsure.title } : {};
}

export default async function AdvicePage({ params }: PageProps<"/[lang]/1220">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { unsure: t, call } = dictionaries[lang];

  return (
    <Answer lang={lang} current="unsure" back={`/${lang}`}>
      <Head name="choice-unsure" title={t.title}>
        <Picture name="ask_1220" width={62} />
      </Head>
      <Stop icon="call">
        <div className="grid gap-3">
          <a href="tel:1220" className="btn min-h-24 text-[min(34px,14vw-20px)]">
            <Icon name="call" size={34} />
            <span>
              {call} 1220
              <span className="block text-lg">{t.callNote}</span>
            </span>
          </a>
          <p>{t.what}</p>
          {t.night && <p className="font-semibold">{t.night}</p>}
        </div>
      </Stop>
      <Stop icon="wait" title={t.hoursTitle}>
        <dl className="panel grid gap-2">
          {t.hours.map((h) => (
            <div key={h.lang} className="flex flex-wrap justify-between gap-x-4">
              <dt>{h.lang}</dt>
              <dd className="font-bold">{h.time}</dd>
            </div>
          ))}
          <div className="flex flex-wrap justify-between gap-x-4 border-t border-hair pt-3">
            <dt>{t.abroad}</dt>
            <dd>
              <a href="tel:+3726346630" className="link">
                +372 634 6630
              </a>
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-muted">{t.price}</p>
      </Stop>
      <Stop icon="speak">
        <p className="pt-2.5 text-xl font-bold">{t.worse}</p>
        <div className="mt-4">
          <Sources lang={lang} urls={[SOURCES.p1220]} />
        </div>
      </Stop>
    </Answer>
  );
}
