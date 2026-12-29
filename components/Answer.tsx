import Link from "next/link";
import { Fragment, ViewTransition } from "react";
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
    // Beside an answer the pressed button's names belong to the answer itself.
    const pressed = id === current;
    const share = current ? "stay" : "morph";
    const station = (
      <span className="station">
        <Picture name={picture} width={62} />
      </span>
    );
    const link = (
      <Link
        href={`/${lang}/${path}`}
        className={id === "life" ? "choice red" : "choice"}
        aria-current={pressed ? "true" : undefined}
      >
        {pressed ? (
          station
        ) : (
          <ViewTransition name={`picture-${id}`} share={share} default="none">
            {station}
          </ViewTransition>
        )}
        <span>
          <strong>{t.choices[id].title}</strong>
          <small>{t.choices[id].sub}</small>
        </span>
        <Icon name="arrow" size={28} />
      </Link>
    );
    return pressed ? (
      <Fragment key={id}>{link}</Fragment>
    ) : (
      <ViewTransition key={id} name={`choice-${id}`} share={share} default="none">
        {link}
      </ViewTransition>
    );
  });
}

/** The question and its choices: the whole of the home screen, the left side of an answer. */
export function Question({ lang, current }: { lang: Locale; current?: ChoiceId }) {
  const t = dictionaries[lang];
  return (
    <>
      <ViewTransition name="question" share="stay" default="none">
        {current ? (
          <p className="question">
            <Link href={`/${lang}`}>{t.home.question}</Link>
          </p>
        ) : (
          <h1 className="question">{t.home.question}</h1>
        )}
      </ViewTransition>
      <ViewTransition name="choose" share="stay" default="none">
        <p className="stop mt-4 mb-3 items-center">
          <span className="node node-start" />
          {t.home.choose}
        </p>
      </ViewTransition>
    </>
  );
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
          <Question lang={lang} current={current} />
          <div className="path path-start">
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
        <ViewTransition
          name={name.replace("choice-", "picture-")}
          share="morph"
          default="none"
        >
          <span className="station">{children}</span>
        </ViewTransition>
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

/** Stands above every list of hospitals: the signs that need 112 instead. One tap calls. */
export function Danger({ lang }: { lang: Locale }) {
  return (
    <a href="tel:112" className="sos sos-text">
      <span>
        <Icon name="call" />
      </span>
      <span>{dictionaries[lang].answer.danger}</span>
    </a>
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
