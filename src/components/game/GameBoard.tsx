import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { GAMES, PRAISE, type GameId } from "@/lib/game/content";
import { makeRound, type Question } from "@/lib/game/questions";
import { applyRoundResult, type RoundOutcome } from "@/lib/game/progress";
import { getProgress, setProgress, useProgress } from "@/lib/game/store";
import { celebrate, playCorrect, playWin, playWrong, speak, unlockAudio } from "@/lib/game/audio";
import { CountVisual, PlusVisual, WordVisual } from "./Visuals";
import { RoundComplete, cheer } from "./RoundComplete";
import mascot from "@/assets/uggla.webp";

type Phase = "start" | "playing" | "done";

export function GameBoard({ game }: { game: GameId }) {
  const info = GAMES[game];
  const progress = useProgress();
  const level = progress.levels[game];
  const [phase, setPhase] = useState<Phase>("start");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [shaking, setShaking] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [outcome, setOutcome] = useState<RoundOutcome | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const q = questions[index];

  function start() {
    unlockAudio();
    const round = makeRound(game, getProgress().levels[game]);
    setQuestions(round);
    setIndex(0);
    setWrong([]);
    setSolved(false);
    setResults([]);
    setOutcome(null);
    setPhase("playing");
    const first = round[0];
    if (first) speak(first.speak);
  }

  function finish(res: boolean[]) {
    const firstTry = res.filter(Boolean).length;
    const out = applyRoundResult(getProgress(), game, firstTry, res.length);
    setProgress(out.progress);
    setOutcome(out);
    setPhase("done");
    playWin();
    celebrate();
    const friend = out.sticker ? ` Du fick en ny vän: ${out.sticker.name}!` : " Du fick en pokal!";
    speak(`${cheer(firstTry)} Du fick ${firstTry} stjärnor.${friend}`);
  }

  function choose(option: string) {
    if (!q || solved || wrong.includes(option)) return;
    if (option === q.answer) {
      const next = [...results, wrong.length === 0];
      setSolved(true);
      setResults(next);
      playCorrect();
      speak(PRAISE[Math.floor(Math.random() * PRAISE.length)] ?? "Rätt!");
      timer.current = window.setTimeout(() => {
        if (index + 1 < questions.length) {
          const nq = questions[index + 1];
          setIndex(index + 1);
          setWrong([]);
          setSolved(false);
          if (nq) speak(nq.speak);
        } else {
          finish(next);
        }
      }, 1500);
    } else {
      setWrong([...wrong, option]);
      setShaking(option);
      window.setTimeout(() => setShaking(null), 450);
      playWrong();
      speak("Nästan! Försök igen.");
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 pb-8 pt-[max(1rem,env(safe-area-inset-top))] md:px-8">
      <header className="flex items-center justify-between gap-4">
        <Link to="/" className="chunky tone-card size-16 text-3xl" aria-label="Tillbaka hem">
          ←
        </Link>
        {phase === "playing" && (
          <div className="flex gap-2 md:gap-3" aria-label={`Fråga ${index + 1} av ${questions.length}`}>
            {questions.map((_, i) => (
              <span
                key={i}
                className={`flex size-10 items-center justify-center rounded-full font-display text-xl font-extrabold transition-all md:size-12 ${
                  i < results.length
                    ? results[i]
                      ? "star-glow bg-card text-3xl"
                      : "bg-success text-success-foreground"
                    : i === index
                      ? "scale-110 bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {i < results.length ? (results[i] ? "★" : "✓") : i + 1}
              </span>
            ))}
          </div>
        )}
        {phase === "playing" && q ? (
          <button
            type="button"
            onClick={() => speak(q.speak)}
            className="chunky tone-secondary size-16 text-3xl"
            aria-label="Lyssna igen"
          >
            🔊
          </button>
        ) : (
          <span className="size-16" />
        )}
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-8 py-6">
        {phase === "start" && (
          <div className="flex flex-col items-center gap-6 text-center">
            <img src={mascot} alt="Ugglan Ulla" className="animate-float size-56 rounded-full shadow-lg md:size-64" />
            <h1 className="text-6xl font-extrabold md:text-7xl">{info.title}</h1>
            <p className="max-w-xl text-2xl text-muted-foreground">{info.tagline}</p>
            <span className="rounded-full bg-muted px-5 py-1 font-display text-xl font-bold text-muted-foreground">
              Nivå {level} av 3
            </span>
            <button type="button" onClick={start} className={`chunky ${info.tone} animate-glow mt-2 px-14 py-6 text-4xl`}>
              ▶ Börja spela!
            </button>
          </div>
        )}

        {phase === "playing" && q && (
          <>
            <p className="text-center font-display text-3xl font-bold md:text-4xl">{q.prompt}</p>
            <div key={`v${index}`} className="flex min-h-[18rem] items-center justify-center">
              {q.visual.type === "word" && <WordVisual visual={q.visual} solved={solved} />}
              {q.visual.type === "count" && <CountVisual visual={q.visual} />}
              {q.visual.type === "plus" && <PlusVisual visual={q.visual} solved={solved} />}
            </div>
            <div key={`o${index}`} className="flex flex-wrap justify-center gap-4 md:gap-6">
              {q.options.map((opt, i) => {
                const isWrong = wrong.includes(opt);
                const isRight = solved && opt === q.answer;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => choose(opt)}
                    disabled={isWrong || solved}
                    className={`chunky animate-pop size-28 text-6xl md:size-36 md:text-7xl ${
                      q.visual.type === "word" ? "font-sans" : ""
                    } ${isRight ? "tone-success scale-110" : info.tone} ${isWrong ? "answer-wrong" : ""} ${
                      shaking === opt ? "animate-shake" : ""
                    }`}
                    style={{ animationDelay: `${i * 70}ms` }}
                    aria-label={`Svar ${opt}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {phase === "done" && outcome && <RoundComplete outcome={outcome} onAgain={start} />}
      </main>
    </div>
  );
}
