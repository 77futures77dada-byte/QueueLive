import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Answer, { Danger, Head, List, Sources, Stop } from "@/components/Answer";
import HospitalRows from "@/components/HospitalRows";
import { Icon, Picture } from "@/components/Signs";
import { HOSPITALS, SOURCES, toRow, type HospitalSlug } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";

type Props = PageProps<"/[lang]/emo/[who]">;

const TITLES = {
  adult: "adultTitle",
  child: "childTitle",
  "teen-injury": "teenInjuryTitle",
  "teen-illness": "teenIllnessTitle",
} as const;
type Who = keyof typeof TITLES;

/** At 16-17 injuries go to the adult departments, illness mostly does not. */
const PLACES: Record<Who, HospitalSlug[]> = {
  adult: ["perh", "ida-tallinna", "laane-tallinna"],
  child: ["lastehaigla"],
  "teen-injury": ["perh", "ida-tallinna"],
  "teen-illness": ["lastehaigla", "ida-tallinna", "laane-tallinna"],
};

const isWho = (value: string): value is Who => Object.hasOwn(TITLES, value);

export function generateStaticParams() {
  return Object.keys(TITLES).map((who) => ({ who }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, who } = await params;
  return isLocale(lang) && isWho(who) ? { title: dictionaries[lang].answer[TITLES[who]] } : {};
}

export default async function EmoPage({ params }: Props) {
  const { lang, who } = await params;
  if (!isLocale(lang) || !isWho(who)) notFound();
  const { answer: t, hospital, call } = dictionaries[lang];
  const child = who === "child";
  const signs = {
    adult: [...t.illnessSigns, ...t.injurySigns],
    child: t.childSigns,
    "teen-injury": t.injurySigns,
    "teen-illness": t.illnessSigns,
  }[who];
  const other: Who | null =
    who === "teen-injury" ? "teen-illness" : who === "teen-illness" ? "teen-injury" : null;
  const rows = PLACES[who].map((slug) => toRow(HOSPITALS[slug], lang));
  // "Adults: from 18" on the first card would read as a refusal to someone of 16.
  if (who === "teen-injury") rows[0].ages = HOSPITALS.perh.takes[1][lang];

  return (
    <Answer lang={lang} current="emo" back={`/${lang}/emo`}>
      <Head name={`who-${who}`} title={t[TITLES[who]]}>
        {who.startsWith("teen") ? "16–17" : <Picture name={child ? "child" : "adult_injury"} width={62} />}
      </Head>
      <Danger lang={lang} />
      {who === "adult" && (
        <Stop>
          <p className="font-semibold">{t.illnessNote}</p>
        </Stop>
      )}
      <HospitalRows lang={lang} rows={rows} actions locate={!child} />
      <Stop icon="wait">
        <p className="pt-2.5 font-semibold">{hospital.order}</p>
      </Stop>
      <Stop icon="list" title={t.emoTitle}>
        <div className="panel grid gap-4">
          <p className="font-semibold">{t.signsDoubt}</p>
          <List items={signs} />
          <a href="tel:1220" className="btn btn-line">
            <Icon name="call" />
            {call} 1220
          </a>
          {other && (
            <p>
              {t.otherTeen}:{" "}
              <Link href={`/${lang}/emo/${other}`} className="link">
                {t[TITLES[other]]}
              </Link>
            </p>
          )}
        </div>
      </Stop>
      <Stop>
        <p>{child ? `${t.all}. ${t.openOne}` : t.open}</p>
      </Stop>
      <Stop icon="help" title={t.special}>
        <div className="grid gap-4">
          <List items={t.specialItems} />
          <Sources
            lang={lang}
            urls={[
              child ? SOURCES.children : SOURCES.terviseamet,
              HOSPITALS["ida-tallinna"].sources[0],
            ]}
          />
        </div>
      </Stop>
    </Answer>
  );
}
