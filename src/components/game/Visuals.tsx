import { useState } from "react";
import type { Visual } from "@/lib/game/questions";
import { playPop, speak } from "@/lib/game/audio";

export function WordVisual({ visual, solved }: { visual: Extract<Visual, { type: "word" }>; solved: boolean }) {
  const word = visual.lowercase ? visual.word.toLowerCase() : visual.word.toUpperCase();
  const first = word.charAt(0);
  const rest = word.slice(1);
  return (
    <button
      type="button"
      onClick={() => speak(visual.word)}
      className="flex flex-col items-center gap-4"
      aria-label={`Lyssna på ordet ${visual.word}`}
    >
      <span className="animate-float text-[9rem] leading-none md:text-[11rem]" aria-hidden>
        {visual.emoji}
      </span>
      <span className="flex items-end gap-1 font-sans text-6xl font-bold tracking-wide md:text-7xl">
        <span
          className={
            solved
              ? "animate-pop rounded-2xl bg-success px-3 text-success-foreground"
              : "inline-block min-w-[1.1em] rounded-2xl border-4 border-dashed border-primary px-2 text-center text-transparent"
          }
        >
          {solved ? first : "?"}
        </span>
        <span>{rest}</span>
      </span>
    </button>
  );
}

export function CountVisual({ visual }: { visual: Extract<Visual, { type: "count" }> }) {
  const [tapped, setTapped] = useState<number[]>([]);
  return (
    <div className="flex max-w-3xl flex-wrap justify-center gap-3 md:gap-4">
      {Array.from({ length: visual.count }, (_, i) => {
        const order = tapped.indexOf(i);
        return (
          <button
            key={i}
            type="button"
            onClick={() => {
              if (order !== -1) return;
              const n = tapped.length + 1;
              setTapped([...tapped, i]);
              playPop(n);
              speak(String(n));
            }}
            className={`relative flex size-20 items-center justify-center rounded-3xl text-5xl transition-transform active:scale-90 md:size-24 md:text-6xl ${
              order !== -1 ? "bg-accent/60" : "bg-card shadow-sm"
            }`}
            aria-label={order !== -1 ? `Räknad som ${order + 1}` : "Tryck för att räkna"}
          >
            <span className="animate-pop" style={{ animationDelay: `${i * 60}ms` }} aria-hidden>
              {visual.emoji}
            </span>
            {order !== -1 && (
              <span className="animate-pop absolute -right-2 -top-2 flex size-9 items-center justify-center rounded-full bg-secondary font-display text-xl font-extrabold text-secondary-foreground">
                {order + 1}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Group({ emoji, n }: { emoji: string; n: number }) {
  return (
    <div className="surface flex max-w-[16rem] flex-wrap justify-center gap-1 p-4">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="animate-pop text-4xl md:text-5xl" style={{ animationDelay: `${i * 50}ms` }} aria-hidden>
          {emoji}
        </span>
      ))}
    </div>
  );
}

export function PlusVisual({ visual, solved }: { visual: Extract<Visual, { type: "plus" }>; solved: boolean }) {
  const sign = "font-display text-6xl font-extrabold text-primary md:text-7xl";
  if (visual.missing) {
    return (
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-4 font-display text-7xl font-extrabold md:text-8xl">
          <span>{visual.a}</span>
          <span className="text-primary">+</span>
          <span
            className={
              solved
                ? "animate-pop rounded-3xl bg-success px-5 text-success-foreground"
                : "rounded-3xl border-4 border-dashed border-primary px-5 text-primary"
            }
          >
            {solved ? visual.b : "?"}
          </span>
          <span className="text-primary">=</span>
          <span>10</span>
        </div>
        <div className="grid grid-cols-5 gap-2 md:gap-3" aria-label="Tiorutan">
          {Array.from({ length: 10 }, (_, i) => {
            const filled = i < visual.a;
            return (
              <div
                key={i}
                data-filled={filled}
                data-revealed={!filled && solved}
                className="tenframe-cell flex size-16 items-center justify-center text-4xl md:size-20 md:text-5xl"
              >
                {(filled || solved) && (
                  <span className="animate-pop" aria-hidden>
                    {visual.emoji}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5">
        <Group emoji={visual.emoji} n={visual.a} />
        <span className={sign}>+</span>
        <Group emoji={visual.emoji} n={visual.b} />
      </div>
      <div className="flex items-center gap-4 font-display text-6xl font-extrabold md:text-7xl">
        <span>{visual.a}</span>
        <span className="text-primary">+</span>
        <span>{visual.b}</span>
        <span className="text-primary">=</span>
        <span
          className={
            solved
              ? "animate-pop rounded-3xl bg-success px-5 text-success-foreground"
              : "rounded-3xl border-4 border-dashed border-primary px-5 text-primary"
          }
        >
          {solved ? visual.a + visual.b : "?"}
        </span>
      </div>
    </div>
  );
}
