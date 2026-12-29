import type { Metadata } from "next";
import Link from "next/link";
import { List, Stop } from "@/components/Answer";
import { Gauge, Logo, Picture } from "@/components/Signs";

export const metadata: Metadata = {
  title: "Haiglale: tasuta piloot",
  description: "Üks vajutus registratuuris, ja inimesed näevad enne tulekut, kui kaua oodatakse.",
};

export default function ForHospitals() {
  return (
    <>
      <header className="top wrap">
        <span className="brand">
          <Logo />
          Tervishoiujärjekord
        </span>
        <Link href="/et" className="link ml-auto inline-flex min-h-12 items-center">
          Vaata lehte
        </Link>
      </header>
      <aside className="proto">
        <p className="wrap py-1.5">Prototüüp. Arst ei ole tekste kontrollinud.</p>
      </aside>
      <main className="stage wrap">
        <div className="lg:sticky lg:top-28">
          <h1 className="question">Üks vajutus. Inimesed teavad, kui kaua oodata.</h1>
          <p className="mt-5 text-xl">
            Registratuur märgib ooteaja kolme nupuga. Inimene näeb seda telefonis enne, kui ta kohale
            tuleb.
          </p>
          <Picture
            name="staff_tablet"
            width={400}
            className="mx-auto mt-4 h-auto w-full max-w-[400px]"
          />
        </div>

        <div className="path mt-8 lg:mt-2">
          <Stop icon="check" title="Mida haigla saab">
            <List
              items={[
                "Inimene näeb enne tulekut, keda EMO vastu võtab ja keda mitte.",
                "Ooteaja kõrval seisab alati: vastuvõtu järjekorra määrab seisundi raskus.",
                "Leht näitab ka 1220 ja perearsti võimalust, kui inimene ei tea, kuhu pöörduda.",
                "Tekstid eesti, vene ja inglise keeles.",
              ]}
            />
          </Stop>

          <Stop icon="wait" title="Nii näeb see välja">
            <p className="mb-3">
              Registratuuri lehel on kolm nuppu. Vajutad ühte, ja aeg on kohe avalik. Kasutajakontot
              ega programmi ei ole vaja, piisab lingist.
            </p>
            <div className="grid gap-2" role="img" aria-label="Kolm nuppu: alla 1 tunni, 1–3 tundi, üle 3 tunni">
              {(["Alla 1 tunni", "1–3 tundi", "Üle 3 tunni"] as const).map((label, i) => (
                <span
                  key={label}
                  className="flex min-h-[72px] items-center gap-4 rounded-2xl border-2 border-hair bg-surface px-5 text-[22px] font-bold"
                >
                  <Gauge level={(i + 1) as 1 | 2 | 3} />
                  {label}
                </span>
              ))}
            </div>
            <p className="mt-3">
              Märge kehtib 2 tundi. Pärast seda näitab leht jälle haigla enda avaldatud tavalist
              ooteaega.
            </p>
          </Stop>

          <Stop icon="list" title="Mida me ei tee">
            <List
              items={[
                "Me ei pane diagnoosi ega hinda, kui raske on kellegi seisund.",
                "Me ei luba kellelegi kiiret vastuvõttu.",
                "Me ei kogu patsientide andmeid. Personalilt ei küsi me nime.",
                "Me ei esine haigla nimel. Haigla andmed on viidetega haigla enda lehele.",
              ]}
            />
          </Stop>

          <Stop icon="route" title="Tasuta piloot">
            <ol className="grid list-decimal gap-2 pl-6 marker:font-bold marker:text-accent">
              <li className="pl-1">Haigla vaatab üle oma andmed ja tekstid.</li>
              <li className="pl-1">Registratuur saab salajase lingi ja prinditava QR-sildi.</li>
              <li className="pl-1">Kokkulepitud ajal märgib personal ooteaega, kui see muutub.</li>
              <li className="pl-1">Lõpus vaatame koos, kas sellest oli kasu. Lõpetada võib iga hetk.</li>
            </ol>
            <p className="mt-4 text-xl font-bold">Piloot on haiglale tasuta.</p>
          </Stop>

          <Stop icon="help" title="Mis on veel tegemata">
            <p>
              See on prototüüp. Arst ei ole tekste kontrollinud ja leht on otsingumootoritele suletud.
              Ükski haigla ei ole seda veel heaks kiitnud.
            </p>
          </Stop>
        </div>
      </main>
    </>
  );
}
