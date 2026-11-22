import { getProgress } from "./store";

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };
let ctx: AudioContext | null = null;

function soundOn() {
  return getProgress().sound;
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Call from a tap: iPad only allows sound after the child has touched the screen. */
export function unlockAudio() {
  audio();
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.getVoices();
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = "sine", gain = 0.16) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + at;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playCorrect() {
  if (!soundOn()) return;
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.25, "triangle"));
}

export function playWrong() {
  if (!soundOn()) return;
  tone(330, 0, 0.18, "sine", 0.12);
  tone(262, 0.14, 0.28, "sine", 0.12);
}

export function playPop(step = 0) {
  if (!soundOn()) return;
  tone(440 + step * 45, 0, 0.12, "sine", 0.14);
}

export function playWin() {
  if (!soundOn()) return;
  const melody = [523, 659, 784, 659, 784, 1047];
  melody.forEach((f, i) => tone(f, i * 0.13, 0.3, "triangle", 0.18));
  tone(1568, 0.85, 0.6, "sine", 0.08);
}

export function speak(text: string) {
  if (!soundOn() || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "sv-SE";
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("sv"));
  if (voice) u.voice = voice;
  u.rate = 0.9;
  u.pitch = 1.1;
  synth.speak(u);
}

export function celebrate() {
  if (typeof window === "undefined") return;
  void import("canvas-confetti").then(({ default: confetti }) => {
    const colors = ["#F59E42", "#2BA3A8", "#F7CF4A", "#E8637A", "#5DBB63"];
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 }, colors, disableForReducedMotion: true });
    window.setTimeout(
      () => confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0 }, colors, disableForReducedMotion: true }),
      250,
    );
    window.setTimeout(
      () => confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1 }, colors, disableForReducedMotion: true }),
      400,
    );
  });
}
