import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Answer, { Head, List, Sources, Stop } from "@/components/Answer";
import HospitalRows from "@/components/HospitalRows";
import { Picture } from "@/components/Signs";
import { HOSPITALS, SOURCES, toRow, type HospitalSlug } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";

type Props = PageProps<"/[lang]/emo/[who]">;

const TITLES = { adult: "adultTitle", child: "childTitle", teen: "teenTitle" } as const;
type Who = keyof typeof TITLES;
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
  const rows = (...slugs: HospitalSlug[]) => slugs.map((s) => toRow(HOSPITALS[s], lang));
  const child = who === "child";

  return (
    <Answer lang={lang} current="emo" back={`/${lang}/emo`}>
      <Head name={`who-${who}`} title={t[TITLES[who]]}>
        {who === "teen" ? "16–17" : <Picture name={child ? "child" : "adult_injury"} width={62} />}
      </Head>
      {who === "adult" && (
        <>
          <Stop>
            <p>
              {t.open} {t.illnessNote}
            </p>
          </Stop>
          <HospitalRows
            lang={lang}
            rows={rows("perh", "ida-tallinna", "laane-tallinna")}
            actions
            locate
          />
        </>
      )}
      {child && (
        <>
          <HospitalRows lang={lang} rows={rows("lastehaigla")} actions />
          <Stop>
            <p>
              {t.all}. {t.openOne}
            </p>
          </Stop>
        </>
      )}
      {who === "teen" && (
        <>
          <h2 className="stop">
            <span />
            {t.trauma}
          </h2>
          <HospitalRows lang={lang} rows={rows("perh", "ida-tallinna")} actions />
          <h2 className="stop mt-4">
            <span />
            {t.illness}
          </h2>
          <HospitalRows
            lang={lang}
            rows={rows("lastehaigla", "ida-tallinna", "laane-tallinna")}
            actions
            locate
            morph={false}
          />
          <Stop>
            <p>{t.open}</p>
          </Stop>
        </>
      )}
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
