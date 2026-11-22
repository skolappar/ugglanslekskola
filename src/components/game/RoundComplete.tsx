import { Link } from "@tanstack/react-router";
import type { RoundOutcome } from "@/lib/game/progress";
import { ROUND_LENGTH } from "@/lib/game/questions";
import { speak } from "@/lib/game/audio";

export function cheer(stars: number) {
  if (stars === ROUND_LENGTH) return "Perfekt! Alla rätt!";
  if (stars >= 3) return "Jättebra jobbat!";
  return "Bra kämpat!";
}

export function RoundComplete({ outcome, onAgain }: { outcome: RoundOutcome; onAgain: () => void }) {
  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <h1 className="animate-pop text-6xl font-extrabold text-primary md:text-7xl">{cheer(outcome.starsEarned)}</h1>

      <div className="flex gap-2 md:gap-4" aria-label={`${outcome.starsEarned} av ${ROUND_LENGTH} stjärnor`}>
        {Array.from({ length: ROUND_LENGTH }, (_, i) => (
          <span
            key={i}
            className={`animate-reveal text-7xl md:text-8xl ${i < outcome.starsEarned ? "star-glow" : "text-muted"}`}
            style={{ animationDelay: `${300 + i * 180}ms` }}
            aria-hidden
          >
            ★
          </span>
        ))}
      </div>

      {outcome.leveledUp && (
        <div className="animate-pop chunky tone-accent px-6 py-2 text-2xl" style={{ animationDelay: "1.3s" }}>
          ⬆️ Ny nivå upplåst!
        </div>
      )}

      {outcome.sticker ? (
        <button
          type="button"
          onClick={() => speak(outcome.sticker?.name ?? "")}
          className="surface animate-pop flex flex-col items-center gap-2 px-10 py-6"
          style={{ animationDelay: "1.5s" }}
        >
          <span className="font-display text-xl font-bold text-muted-foreground">Ny vän i samlingen!</span>
          <span className="animate-glow rounded-full text-[7rem] leading-none" aria-hidden>
            {outcome.sticker.emoji}
          </span>
          <span className="font-display text-3xl font-extrabold">{outcome.sticker.name}</span>
        </button>
      ) : (
        <div className="surface animate-pop flex flex-col items-center gap-2 px-10 py-6" style={{ animationDelay: "1.5s" }}>
          <span className="font-display text-xl font-bold text-muted-foreground">Samlingen är full – här är en pokal!</span>
          <span className="text-[7rem] leading-none" aria-hidden>
            🏆
          </span>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-4">
        <button type="button" onClick={onAgain} className="chunky tone-success px-10 py-5 text-3xl">
          🔁 Spela igen
        </button>
        <Link to="/samling" className="chunky tone-secondary px-8 py-5 text-3xl">
          🎴 Samlingen
        </Link>
        <Link to="/" className="chunky tone-card px-8 py-5 text-3xl">
          🏠 Hem
        </Link>
      </div>
    </div>
  );
}
