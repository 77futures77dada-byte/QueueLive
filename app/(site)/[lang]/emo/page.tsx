import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import Answer, { Head } from "@/components/Answer";
import { Icon, Picture } from "@/components/Signs";
import { dictionaries, isLocale } from "@/lib/i18n";

const WHO = [
  { id: "adult", age: "18+" },
  { id: "child", age: "0–15" },
  { id: "teen", age: "16–17" },
] as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/emo">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: dictionaries[lang].who.title } : {};
}

export default async function WhoPage({ params }: PageProps<"/[lang]/emo">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { who: t } = dictionaries[lang];

  return (
    <Answer lang={lang} current="emo" back={`/${lang}`}>
      <Head name="choice-emo" title={t.title}>
        <Picture name="emo" width={62} />
      </Head>
      {WHO.map(({ id, age }) => (
        <ViewTransition key={id} name={`who-${id}`} share="morph" default="none">
          <Link href={`/${lang}/emo/${id}`} className="choice">
            <span className="station" aria-hidden>
              {age}
            </span>
            <span>
              <strong>{t[id].title}</strong>
              <small>{t[id].sub}</small>
            </span>
            <Icon name="arrow" size={28} />
          </Link>
        </ViewTransition>
      ))}
      <Link href={`/${lang}/112`} className="choice red mt-4">
        <span className="station text-red!">
          <Icon name="call" size={34} />
        </span>
        <span>
          <strong className="text-xl!">{t.lifeFirst}</strong>
        </span>
        <Icon name="arrow" size={28} />
      </Link>
    </Answer>
  );
}
