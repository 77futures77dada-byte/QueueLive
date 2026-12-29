import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Answer, { BigSos, Head, List, Sources, Stop } from "@/components/Answer";
import { Picture } from "@/components/Signs";
import { SOURCES } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/112">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: dictionaries[lang].life.title } : {};
}

export default async function LifePage({ params }: PageProps<"/[lang]/112">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { life: t, call } = dictionaries[lang];

  return (
    <Answer lang={lang} current="life" back={`/${lang}`}>
      <Head name="choice-life" title={t.title} red>
        <Picture name="call_112" width={62} />
      </Head>
      <Stop icon="call">
        <div className="grid gap-3">
          <BigSos label={call} />
          <p>{t.free}</p>
          <p className="font-semibold">{t.doubt}</p>
        </div>
      </Stop>
      <Stop icon="list" title={t.signsTitle}>
        <div className="panel grid gap-4">
          <List items={t.signs} red />
          <p className="font-semibold">{t.notListed}</p>
        </div>
      </Stop>
      <Stop icon="speak" title={t.sayTitle}>
        <div className="grid gap-4">
          <List items={t.say} />
          <Sources lang={lang} urls={[SOURCES.terviseamet, SOURCES.p112]} />
        </div>
      </Stop>
    </Answer>
  );
}
