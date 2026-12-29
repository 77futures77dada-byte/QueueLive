import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MapPanel from "@/components/MapPanel";
import { HOSPITAL_LIST, toRow } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/map">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: dictionaries[lang].map.title } : {};
}

/** The map itself is in the layout. */
export default async function MapPage({ params }: PageProps<"/[lang]/map">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { map, answer } = dictionaries[lang];
  const rows = HOSPITAL_LIST.map((h) => ({
    ...toRow(h, lang),
    usualLong: h.wait.long[lang],
    entrance: h.entrance[lang],
  }));

  return <MapPanel lang={lang} rows={rows} text={{ ...map, details: answer.details }} />;
}
