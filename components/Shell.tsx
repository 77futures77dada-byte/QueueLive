"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, type Locale } from "@/lib/locales";
import { Icon } from "./Signs";

const NAMES: Record<Locale, string> = { et: "Eesti", ru: "Русский", en: "English" };

/** Same page, other language. */
export function Languages({ lang, label }: { lang: Locale; label: string }) {
  const rest = usePathname().split("/").slice(2).join("/");
  return (
    <nav className="langs" aria-label={label}>
      {LOCALES.map((l) => (
        <Link
          key={l}
          href={rest ? `/${l}/${rest}` : `/${l}`}
          hrefLang={l}
          lang={l}
          prefetch={false}
          aria-current={l === lang ? "true" : undefined}
          aria-label={`${l.toUpperCase()}, ${NAMES[l]}`}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}

export function Bar({
  lang,
  labels,
}: {
  lang: Locale;
  labels: { label: string; help: string; map: string; call: string };
}) {
  const onMap = usePathname() === `/${lang}/map`;
  return (
    <nav className="bar no-print" aria-label={labels.label}>
      <Link href={`/${lang}`} className="tab" aria-current={onMap ? undefined : "true"}>
        <Icon name="help" />
        {labels.help}
      </Link>
      <Link href={`/${lang}/map`} className="tab" aria-current={onMap ? "page" : undefined}>
        <Icon name="map" />
        {labels.map}
      </Link>
      <a href="tel:112" className="sos">
        <span>
          <Icon name="call" size={30} />
        </span>
        <span>
          <small>{labels.call}</small> <b>112</b>
        </span>
      </a>
    </nav>
  );
}
