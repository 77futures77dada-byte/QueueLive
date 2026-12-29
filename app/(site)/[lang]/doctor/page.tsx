import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Answer, { Danger, Head, List, Sources, Stop } from "@/components/Answer";
import { Icon, Picture } from "@/components/Signs";
import { SOURCES } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/doctor">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: dictionaries[lang].doctor.title } : {};
}

export default async function DoctorPage({ params }: PageProps<"/[lang]/doctor">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { doctor: t, call } = dictionaries[lang];

  return (
    <Answer lang={lang} current="wait" back={`/${lang}`}>
      <Head name="choice-wait" title={t.title}>
        <Picture name="family_doctor" width={62} />
      </Head>
      <Stop icon="list" title={t.dontWait}>
        <div className="panel grid gap-4">
          <Danger lang={lang} />
          <List items={t.dontWaitItems} />
          <Link href={`/${lang}/emo`} className="btn btn-line">
            {t.goEmo}
          </Link>
        </div>
      </Stop>
      <Stop icon="adult">
        <div className="grid gap-3">
          <a href={SOURCES.gpList} target="_blank" rel="noopener noreferrer" className="btn">
            {t.find}
          </a>
          <p className="text-base text-muted">{t.findNote}</p>
        </div>
      </Stop>
      <Stop icon="call" title={t.tonight}>
        <div className="grid gap-3">
          <a href="tel:1220" className="btn btn-line">
            <Icon name="call" />
            {call} 1220
          </a>
          <p>{t.lead}</p>
        </div>
      </Stop>
      <Stop icon="pin">
        <div className="grid gap-3 pt-2.5">
          <p>
            {t.duty}{" "}
            <a href={SOURCES.onCallGp} target="_blank" rel="noopener noreferrer" className="link">
              {t.dutyLink}
            </a>
          </p>
          <Sources lang={lang} urls={[SOURCES.terviseamet, SOURCES.portal, SOURCES.onCallGp]} />
        </div>
      </Stop>
    </Answer>
  );
}
