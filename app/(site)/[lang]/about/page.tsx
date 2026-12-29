import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Back, List } from "@/components/Answer";
import { HOSPITAL_LIST, SOURCES } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: dictionaries[lang].about.title } : {};
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { about: t, back, checked } = dictionaries[lang];
  const urls = [
    ...new Set([...Object.values(SOURCES), ...HOSPITAL_LIST.flatMap((h) => h.sources)]),
  ];

  return (
    <ViewTransition enter="arrive" exit="leave" default="none">
      <div className="both">
        <div>
          <Back href={`/${lang}`} label={back} />
          <h1 className="title mb-6">{t.title}</h1>
          <List items={t.items} />
        </div>
        <div className="mt-10 lg:mt-16">
          <h2 className="mb-1">{t.sources}</h2>
          <p className="mb-4 text-muted">{checked}</p>
          <ul className="panel grid gap-3">
            {urls.map((url) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link text-base break-all"
                >
                  {url.replace(/^https:\/\/(www\.)?/, "")}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ViewTransition>
  );
}
