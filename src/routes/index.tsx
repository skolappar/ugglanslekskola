import { createFileRoute, Link } from "@tanstack/react-router";
import { GAME_IDS, GAMES } from "@/lib/game/content";
import { useProgress } from "@/lib/game/store";
import { speak, unlockAudio } from "@/lib/game/audio";
import { StarBadge } from "@/components/game/StarBadge";
import mascot from "@/assets/uggla.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ugglans Lekskola – lärospel för 5–7 år" },
      {
        name: "description",
        content: "Träna bokstavsljud, räkning och tiokamrater med Ugglan Ulla. Upplästa frågor, stjärnor och samlarkort – gjort för iPad.",
      },
      { property: "og:title", content: "Ugglans Lekskola – lärospel för 5–7 år" },
      {
        property: "og:description",
        content: "Bokstäver, räkning och plus med uppläst svenskt tal, stjärnor och samlarkort. Ingen reklam.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const GREETING = "Hej! Jag heter Ulla. Vad vill du träna idag?";

function Home() {
  const progress = useProgress();
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 pb-8 pt-[max(1rem,env(safe-area-inset-top))] md:px-8">
      <header className="flex items-center justify-between">
        <span className="font-display text-2xl font-extrabold text-primary md:text-3xl">Ugglans Lekskola</span>
        <StarBadge />
      </header>

      <section className="flex flex-col items-center gap-6 py-8 md:flex-row md:justify-center md:gap-10 md:py-12">
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            speak(GREETING);
          }}
          className="shrink-0 transition-transform active:scale-95"
          aria-label="Säg hej till Ugglan Ulla"
        >
          <img
            src={mascot}
            alt="Ugglan Ulla vinkar"
            width={640}
            height={640}
            className="animate-float size-48 rounded-full shadow-xl md:size-64"
          />
        </button>
        <div className="speech-bubble max-w-md px-8 py-6 text-center md:text-left">
          <h1 className="text-5xl font-extrabold md:text-6xl">Hej! 👋</h1>
          <p className="mt-2 text-2xl md:text-3xl">Jag heter Ulla. Vad vill du träna idag?</p>
        </div>
      </section>

      <section className="grid flex-1 gap-5 md:grid-cols-3 md:gap-6" aria-label="Välj spel">
        {GAME_IDS.map((id, i) => {
          const g = GAMES[id];
          return (
            <Link
              key={id}
              to="/spel/$spel"
              params={{ spel: id }}
              onClick={() => unlockAudio()}
              className={`chunky ${g.tone} animate-pop flex-col !justify-between gap-3 p-6 text-left md:min-h-72 md:p-8`}
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <span className="text-7xl md:text-8xl" aria-hidden>
                {g.emoji}
              </span>
              <span className="w-full">
                <span className="block text-4xl leading-tight">{g.title}</span>
                <span className="mt-1 block font-sans text-xl font-bold opacity-90">{g.tagline}</span>
              </span>
              <span className="w-full font-sans text-lg font-bold opacity-90">
                Nivå {progress.levels[id]} · {"★".repeat(progress.levels[id])}
              </span>
            </Link>
          );
        })}
      </section>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <Link to="/samling" className="chunky tone-accent px-8 py-4 text-2xl">
          🎴 Min samling
        </Link>
        <Link to="/vuxna" className="font-sans text-lg font-bold text-muted-foreground underline underline-offset-4">
          För vuxna
        </Link>
      </footer>
    </div>
  );
}
