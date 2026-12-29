import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Choices } from "@/components/Answer";
import HospitalRows from "@/components/HospitalRows";
import { HOSPITAL_LIST, toRow } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];

  return (
    <ViewTransition enter="arrive" exit="leave" default="none">
      <div>
        <h1 className="question">{t.home.question}</h1>
        <div className="path path-start mt-4">
          <p className="stop items-center">
            <span className="node node-start" />
            {t.home.choose}
          </p>
          <Choices lang={lang} />
          <div className="stop mt-6 mb-1">
            <span />
            <div>
              <h2>{t.home.hospitals}</h2>
              <p className="mt-2 text-base text-muted">{t.hospital.order}</p>
            </div>
          </div>
          <HospitalRows lang={lang} rows={HOSPITAL_LIST.map((h) => toRow(h, lang))} locate />
        </div>
      </div>
    </ViewTransition>
  );
}
