import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { STICKERS } from "@/lib/game/content";
import { useProgress } from "@/lib/game/store";
import { speak } from "@/lib/game/audio";

export const Route = createFileRoute("/samling")({
  head: () => ({
    meta: [
      { title: "Min samling – Ugglans Lekskola" },
      { name: "description", content: "Alla djurvänner barnet har vunnit i Ugglans Lekskola. En ny vän för varje spelad runda." },
      { property: "og:title", content: "Min samling – Ugglans Lekskola" },
      { property: "og:description", content: "Samla alla 24 djurvänner genom att spela och lära." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Collection,
});

function Collection() {
  const p = useProgress();
  const [wiggle, setWiggle] = useState<string | null>(null);
  const owned = new Set(p.stickers);

  return (
    <div className="mx-auto min-h-dvh max-w-5xl px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))] md:px-8">
      <header className="flex items-center gap-4">
        <Link to="/" className="chunky tone-card size-16 shrink-0 text-3xl" aria-label="Tillbaka hem">
          ←
        </Link>
        <div>
          <h1 className="text-5xl font-extrabold md:text-6xl">Min samling</h1>
          <p className="text-xl text-muted-foreground md:text-2xl">
            Du har {owned.size} av {STICKERS.length} vänner
            {p.trophies > 0 && ` · 🏆 × ${p.trophies}`}
          </p>
        </div>
      </header>

      <div className="mt-4 h-5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${(owned.size / STICKERS.length) * 100}%` }}
        />
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
        {STICKERS.map((s) => {
          const has = owned.has(s.id);
          return (
            <button
              key={s.id}
              type="button"
              disabled={!has}
              onClick={() => {
                speak(s.name);
                setWiggle(s.id);
                window.setTimeout(() => setWiggle(null), 600);
              }}
              className={`surface flex aspect-square flex-col items-center justify-center gap-1 p-2 ${
                has ? "" : "bg-muted shadow-none"
              }`}
              aria-label={has ? s.name : "Inte hittad än"}
            >
              <span className={`text-6xl ${wiggle === s.id ? "animate-wiggle" : ""} ${has ? "" : "opacity-20 grayscale"}`} aria-hidden>
                {has ? s.emoji : "❔"}
              </span>
              <span className="text-center font-display text-sm font-bold leading-tight md:text-base">
                {has ? s.name : "???"}
              </span>
            </button>
          );
        })}
      </div>

      {owned.size === 0 && (
        <p className="mt-10 text-center text-2xl">Spela en runda så får du din första vän! 🦉</p>
      )}
    </div>
  );
}
