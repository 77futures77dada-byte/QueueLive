import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Back, List, Sources, Stop } from "@/components/Answer";
import MarkWait from "@/components/MarkWait";
import { Icon, Picture } from "@/components/Signs";
import { WaitPanel } from "@/components/Wait";
import { HOSPITAL_SLUGS, HOSPITALS, type HospitalSlug } from "@/lib/hospitals";
import { dictionaries, isLocale } from "@/lib/i18n";
import { routeHref, telHref } from "@/lib/links";

type Props = PageProps<"/[lang]/hospital/[slug]">;

const isSlug = (value: string): value is HospitalSlug =>
  (HOSPITAL_SLUGS as readonly string[]).includes(value);

export function generateStaticParams() {
  return HOSPITAL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return isSlug(slug) ? { title: HOSPITALS[slug].name } : {};
}

export default async function HospitalPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLocale(lang) || !isSlug(slug)) notFound();
  const { hospital: t, back, call, route, source } = dictionaries[lang];
  const h = HOSPITALS[slug];

  return (
    <ViewTransition enter="arrive" exit="leave" default="none">
      <div>
        <Back href={`/${lang}`} label={back} />
        <div className="path">
          <ViewTransition name={`place-${slug}`} share="morph" default="none">
            <div className="head">
              <span className="station">
                <Icon name="pin" size={40} />
              </span>
              <div>
                <h1 className="title text-[min(14vw-20px,8.4vw,44px)]!">{h.name}</h1>
                <p className="mt-1 text-muted">{h.translated[lang]}</p>
              </div>
            </div>
          </ViewTransition>

          <Stop icon="adult" title={t.takes}>
            <div className="grid gap-4">
              <List items={h.takes.map((x) => x[lang])} />
              <div className="pair">
                <a href={routeHref(h)} target="_blank" rel="noopener noreferrer" className="btn">
                  <Icon name="route" />
                  {route}
                </a>
                <a href={telHref(h.phone)} className="btn btn-line" aria-label={`${call}: ${h.phone}`}>
                  <Icon name="call" />
                  {h.phone}
                </a>
              </div>
              {h.phone2 && (
                <p>
                  {h.phone2.label[lang]}:{" "}
                  <a href={telHref(h.phone2.number)} className="link">
                    {h.phone2.number}
                  </a>
                </p>
              )}
            </div>
          </Stop>

          <Stop icon="wait" title={t.waitTitle}>
            <div className="panel grid gap-4">
              <WaitPanel
                lang={lang}
                dbId={h.dbId}
                official={h.wait.long[lang]}
                url={h.wait.url}
                source={source}
              />
              <p className="border-t border-hair pt-4 font-semibold">{t.order}</p>
            </div>
            <div className="mt-3">
              <MarkWait lang={lang} dbId={h.dbId} />
            </div>
          </Stop>

          <Stop icon="entrance" title={t.entrance}>
            <p>
              <strong>{h.address}, Tallinn.</strong> {h.entrance[lang]}
            </p>
          </Stop>

          <Stop icon="bag" title={t.bring}>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="min-w-56 flex-1">
                <List items={h.bring.map((x) => x[lang])} />
              </div>
              <Picture name="bring_items" width={168} className="size-[168px]" />
            </div>
          </Stop>

          <Stop icon="list" title={t.after}>
            <ol className="grid list-decimal gap-2 pl-6 marker:font-bold marker:text-accent">
              {h.after.map((step) => (
                <li key={step.en} className="pl-1">
                  {step[lang]}
                </li>
              ))}
            </ol>
            <p className="mt-4 font-semibold">{t.worse}</p>
          </Stop>

          <Stop icon="parking" title={t.parking}>
            <p>{h.parking[lang]}</p>
          </Stop>
          <Stop icon="bus" title={t.transport}>
            <p>{h.transport[lang]}</p>
          </Stop>

          <Stop icon="help" title={t.notHere}>
            <div className="grid gap-5">
              <List items={h.notHere.map((x) => x[lang])} />
              <Sources lang={lang} urls={h.sources} />
            </div>
          </Stop>
        </div>
      </div>
    </ViewTransition>
  );
}
