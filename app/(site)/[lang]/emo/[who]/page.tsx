import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Answer, { Danger, Head, List, Sources, Stop } from "@/components/Answer";
import HospitalRows from "@/components/HospitalRows";
import { Picture } from "@/components/Signs";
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
  const { answer: t, hospital } = dictionaries[lang];
  const child = who === "child";

  return (
    <Answer lang={lang} current="emo" back={`/${lang}/emo`}>
      <Head name={`who-${who}`} title={t[TITLES[who]]}>
        {who.startsWith("teen") ? "16–17" : <Picture name={child ? "child" : "adult_injury"} width={62} />}
      </Head>
      <Danger lang={lang} />
      <HospitalRows
        lang={lang}
        rows={PLACES[who].map((slug) => toRow(HOSPITALS[slug], lang))}
        actions
        locate={!child}
      />
      <Stop>
        <p>{child ? `${t.all}. ${t.openOne}` : t.open}</p>
        {who === "adult" && <p className="mt-2">{t.illnessNote}</p>}
      </Stop>
      <Stop icon="wait">
        <p className="pt-2.5 font-semibold">{hospital.order}</p>
      </Stop>
      <Stop icon="list" title={t.emoTitle}>
        <div className="panel grid gap-4">
          <List items={child ? t.childSigns : t.adultSigns} />
          <p className="font-semibold">{t.signsDoubt}</p>
        </div>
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
