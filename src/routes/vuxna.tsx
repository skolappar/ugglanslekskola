import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GAME_IDS, GAMES } from "@/lib/game/content";
import { MAX_LEVEL } from "@/lib/game/progress";
import { getProgress, resetProgress, setProgress, useProgress } from "@/lib/game/store";

export const Route = createFileRoute("/vuxna")({
  head: () => ({
    meta: [
      { title: "För vuxna – Ugglans Lekskola" },
      {
        name: "description",
        content: "Se barnets framsteg, stäng av ljud och läs hur Ugglans Lekskola bygger på svensk skolpedagogik.",
      },
      { property: "og:title", content: "För vuxna – Ugglans Lekskola" },
      { property: "og:description", content: "Framsteg, inställningar och pedagogiken bakom spelet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Grownups,
});

const PRINCIPLES = [
  ["🔤", "Ljud före bokstavsnamn", "Barnet hör ordet och hittar första ljudet – samma tanke som i förskoleklassens språklekar och appar som Poio och ABC med Yeti."],
  ["🔊", "Allt läses upp", "Frågor, siffror och svar läses upp på svenska, så barn som inte läser än kan spela själva – som i Skoltavlan Junior."],
  ["🍎", "Matte med bilder", "Barnet trycker på varje sak och räknar högt. Plusbron slutar med tiokamrater i en tioruta, precis som i lågstadiet."],
  ["💛", "Snälla misstag", "Fel svar ger en ny chans utan tidspress. Stjärnor ges för rätt på första försöket, men alla rundor ger en vinst."],
  ["📈", "Nivån växer med barnet", "Fyra av fem rätt på första försöket låser upp nästa nivå: fler svar, större tal och små bokstäver."],
  ["🔒", "Inget konto, ingen reklam", "Inga köp, inga annonser och inga personuppgifter. Framstegen sparas bara på den här enheten."],
] as const;

function Gate({ onPass }: { onPass: () => void }) {
  const [task, setTask] = useState<[number, number] | null>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  useEffect(() => {
    setTask([11 + Math.floor(Math.random() * 8), 6 + Math.floor(Math.random() * 7)]);
  }, []);
  if (!task) return null;
  return (
    <form
      className="surface mx-auto mt-10 flex max-w-md flex-col items-center gap-4 p-8 text-center"
      onSubmit={(e) => {
        e.preventDefault();
        if (Number(value) === task[0] + task[1]) onPass();
        else {
          setError(true);
          setValue("");
        }
      }}
    >
      <h2 className="text-3xl font-extrabold">Vuxenspärr</h2>
      <p className="text-lg text-muted-foreground">Skriv svaret för att fortsätta:</p>
      <label className="font-display text-4xl font-extrabold" htmlFor="gate">
        {task[0]} + {task[1]} =
      </label>
      <input
        id="gate"
        inputMode="numeric"
        pattern="[0-9]*"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-32 rounded-2xl border-4 border-input bg-background px-4 py-2 text-center font-display text-4xl font-extrabold outline-none focus:border-ring"
        autoFocus
      />
      {error && <p className="font-bold text-destructive">Inte riktigt – prova igen.</p>}
      <button type="submit" className="chunky tone-secondary px-8 py-3 text-2xl">
        Fortsätt
      </button>
    </form>
  );
}

function Grownups() {
  const p = useProgress();
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="mx-auto min-h-dvh max-w-4xl px-4 pb-12 pt-[max(1rem,env(safe-area-inset-top))] md:px-8">
      <header className="flex items-center gap-4">
        <Link to="/" className="chunky tone-card size-16 shrink-0 text-3xl" aria-label="Tillbaka hem">
          ←
        </Link>
        <h1 className="text-5xl font-extrabold">För vuxna</h1>
      </header>

      {!open ? (
        <Gate onPass={() => setOpen(true)} />
      ) : (
        <div className="mt-8 flex flex-col gap-8 select-text">
          <section className="surface p-6 md:p-8">
            <h2 className="text-3xl font-extrabold">Framsteg</h2>
            <p className="mt-1 text-muted-foreground">
              ★ {p.stars} stjärnor · 🎴 {p.stickers.length} vänner · 🏆 {p.trophies}
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {GAME_IDS.map((id) => {
                const s = p.stats[id];
                const pct = s.questions > 0 ? Math.round((s.firstTry / s.questions) * 100) : null;
                return (
                  <div key={id} className="rounded-3xl bg-muted p-5">
                    <div className="text-4xl" aria-hidden>
                      {GAMES[id].emoji}
                    </div>
                    <h3 className="mt-2 text-2xl font-extrabold">{GAMES[id].title}</h3>
                    <p className="text-sm text-muted-foreground">{GAMES[id].skill}</p>
                    <dl className="mt-3 space-y-1 text-lg">
                      <div className="flex justify-between">
                        <dt>Nivå</dt>
                        <dd className="font-bold">
                          {p.levels[id]} av {MAX_LEVEL}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>Rundor</dt>
                        <dd className="font-bold">{s.rounds}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>Rätt direkt</dt>
                        <dd className="font-bold">{pct === null ? "–" : `${pct} %`}</dd>
                      </div>
                    </dl>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="surface p-6 md:p-8">
            <h2 className="text-3xl font-extrabold">Så är spelet tänkt</h2>
            <p className="mt-2 text-muted-foreground">
              Vi tittade på lärappar som används hemma och i svensk förskoleklass och lågstadiet – bland annat Albert
              Junior, ABC-klubben, Poio, ABC med Yeti och Skoltavlan Junior – och tog med det som fungerar bäst för 5–7-åringar.
            </p>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {PRINCIPLES.map(([icon, title, text]) => (
                <li key={title} className="flex gap-3">
                  <span className="text-3xl" aria-hidden>
                    {icon}
                  </span>
                  <span>
                    <strong className="block font-display text-xl">{title}</strong>
                    <span className="text-muted-foreground">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="surface flex flex-col gap-5 p-6 md:p-8">
            <h2 className="text-3xl font-extrabold">Inställningar</h2>
            <div className="flex items-center justify-between gap-4">
              <span>
                <strong className="block font-display text-xl">Ljud och uppläsning</strong>
                <span className="text-muted-foreground">Tips: kontrollera att iPaden inte står på ljudlöst.</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={p.sound}
                onClick={() => setProgress({ ...getProgress(), sound: !p.sound })}
                className={`chunky px-6 py-3 text-xl ${p.sound ? "tone-success" : "tone-card"}`}
              >
                {p.sound ? "🔊 På" : "🔇 Av"}
              </button>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>
                <strong className="block font-display text-xl">Börja om från noll</strong>
                <span className="text-muted-foreground">Tar bort stjärnor, vänner och nivåer på den här enheten.</span>
              </span>
              {confirmReset ? (
                <span className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetProgress();
                      setConfirmReset(false);
                    }}
                    className="chunky tone-destructive px-5 py-3 text-xl"
                  >
                    Ja, nollställ
                  </button>
                  <button type="button" onClick={() => setConfirmReset(false)} className="chunky tone-card px-5 py-3 text-xl">
                    Avbryt
                  </button>
                </span>
              ) : (
                <button type="button" onClick={() => setConfirmReset(true)} className="chunky tone-card px-6 py-3 text-xl">
                  Nollställ
                </button>
              )}
            </div>
          </section>

          <section className="surface p-6 md:p-8">
            <h2 className="text-3xl font-extrabold">Använd som app på iPaden</h2>
            <ol className="mt-3 list-decimal space-y-1 pl-6 text-lg">
              <li>Öppna spelet i Safari.</li>
              <li>Tryck på Dela-knappen och välj "Lägg till på hemskärmen".</li>
              <li>Vill du låsa iPaden till spelet? Slå på Guidad åtkomst under Inställningar → Hjälpmedel.</li>
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
