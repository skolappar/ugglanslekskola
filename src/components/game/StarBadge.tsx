import { Link } from "@tanstack/react-router";
import { useProgress } from "@/lib/game/store";
import { STICKERS } from "@/lib/game/content";

export function StarBadge() {
  const p = useProgress();
  return (
    <div className="flex items-center gap-3">
      <div className="surface flex items-center gap-2 px-5 py-2 font-display text-2xl font-extrabold">
        <span className="star-glow text-3xl" aria-hidden>★</span>
        <span aria-label={`${p.stars} stjärnor`}>{p.stars}</span>
      </div>
      <Link
        to="/samling"
        className="surface flex items-center gap-2 px-5 py-2 font-display text-2xl font-extrabold transition-transform active:scale-95"
        aria-label="Min samling"
      >
        <span aria-hidden>🎴</span>
        <span>
          {p.stickers.length}/{STICKERS.length}
        </span>
      </Link>
    </div>
  );
}
