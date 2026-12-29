import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HospitalRows from "@/components/HospitalRows";
import { HOSPITAL_LIST, toRow } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/map">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: dictionaries[lang].map.title } : {};
}

export default async function MapPage({ params }: PageProps<"/[lang]/map">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { map: t, hospital } = dictionaries[lang];

  return (
    <div>
      <h1 className="title">{t.title}</h1>
      <p className="mt-2 mb-5 text-muted">{hospital.order}</p>
      <div className="path">
        <HospitalRows lang={lang} rows={HOSPITAL_LIST.map((h) => toRow(h, lang))} actions locate />
      </div>
    </div>
  );
}
