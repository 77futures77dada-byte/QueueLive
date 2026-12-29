import Link from "next/link";
import { ViewTransition } from "react";
import { dictionaries, type Locale } from "@/lib/i18n";
import { Icon, Picture, type IconName } from "./Signs";

const CHOICES = [
  { id: "life", path: "112", picture: "call_112" },
  { id: "emo", path: "emo", picture: "emo" },
  { id: "unsure", path: "1220", picture: "ask_1220" },
  { id: "wait", path: "doctor", picture: "family_doctor" },
] as const;

export type ChoiceId = (typeof CHOICES)[number]["id"];

/** The four big buttons. Beside an answer, `current` marks the pressed one. */
export function Choices({ lang, current }: { lang: Locale; current?: ChoiceId }) {
  const t = dictionaries[lang];
  return CHOICES.map(({ id, path, picture }) => {
    const link = (
      <Link
        href={`/${lang}/${path}`}
        className={id === "life" ? "choice red" : "choice"}
        aria-current={id === current ? "true" : undefined}
      >
        <span className="station">
          <Picture name={picture} width={62} />
        </span>
        <span>
          <strong>{t.choices[id].title}</strong>
          <small>{t.choices[id].sub}</small>
        </span>
        <Icon name="arrow" size={28} />
      </Link>
    );
    // Beside an answer the name belongs to the answer itself.
    return current ? (
      <div key={id}>{link}</div>
    ) : (
      <ViewTransition key={id} name={`choice-${id}`} share="morph" default="none">
        {link}
      </ViewTransition>
    );
  });
}

/** Left: the question and the choices (computer only). Right: the answer on its line. */
export default function Answer({
  lang,
  current,
  back,
  children,
}: {
  lang: Locale;
  current: ChoiceId;
  back: string;
  children: React.ReactNode;
}) {
  const t = dictionaries[lang];
  return (
    <ViewTransition enter="arrive" exit="leave" default="none">
      <div className="both">
        <nav className="side" aria-label={t.home.question}>
          <p className="question mb-6">
            <Link href={`/${lang}`}>{t.home.question}</Link>
          </p>
          <div className="grid gap-3">
            <Choices lang={lang} current={current} />
          </div>
        </nav>
        <div>
          <Back href={back} label={t.back} />
          <div className="path">{children}</div>
        </div>
      </div>
    </ViewTransition>
  );
}

export function Back({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="-mt-2 mb-2 inline-flex min-h-12 items-center gap-2 pr-4 font-semibold text-accent"
    >
      <Icon name="back" size={24} />
      {label}
    </Link>
  );
}

/** The pressed button, unfolded: same name, same picture, now the title. */
export function Head({
  name,
  title,
  red = false,
  children,
}: {
  name: string;
  title: string;
  red?: boolean;
  children: React.ReactNode;
}) {
  return (
    <ViewTransition name={name} share="morph" default="none">
      <div className={red ? "head red" : "head"}>
        <span className="station">{children}</span>
        <h1 className="title">{title}</h1>
      </div>
    </ViewTransition>
  );
}

/** One stop on the line. */
export function Stop({
  icon,
  title,
  children,
}: {
  icon?: IconName;
  title?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="stop">
      {icon ? (
        <span className="node">
          <Icon name={icon} size={24} />
        </span>
      ) : (
        <span />
      )}
      <div className="min-w-0">
        {title && <h2 className="mb-3 pt-2.5">{title}</h2>}
        {children}
      </div>
    </section>
  );
}

export function List({ items, red = false }: { items: string[]; red?: boolean }) {
  return (
    <ul className={red ? "list list-red" : "list"}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function Sources({ lang, urls }: { lang: Locale; urls: string[] }) {
  const t = dictionaries[lang];
  return (
    <p className="text-base text-muted">
      {t.source}:{" "}
      {urls.map((url, i) => (
        <span key={url}>
          {i > 0 && ", "}
          <a href={url} target="_blank" rel="noopener noreferrer" className="link break-words">
            {new URL(url).hostname.replace(/^www\./, "")}{i > 0 && new URL(urls[i - 1]).hostname === new URL(url).hostname && ` (${i + 1})`}
          </a>
        </span>
      ))}
      , {t.checked}
    </p>
  );
}

/** The 112 button in full size. One tap calls. */
export function BigSos({ label }: { label: string }) {
  return (
    <a href="tel:112" className="sos sos-big">
      <span>
        <Icon name="call" size={56} />
      </span>
      <span>
        <small>{label}</small> <b>112</b>
      </span>
    </a>
  );
}
