export type GameId = "bokstaver" | "rakna" | "plus";

export type GameInfo = {
  id: GameId;
  title: string;
  tagline: string;
  emoji: string;
  tone: "tone-letters" | "tone-count" | "tone-plus";
  skill: string;
};

export const GAME_IDS: GameId[] = ["bokstaver", "rakna", "plus"];

export const GAMES: Record<GameId, GameInfo> = {
  bokstaver: {
    id: "bokstaver",
    title: "Första ljudet",
    tagline: "Vilken bokstav börjar ordet på?",
    emoji: "🔤",
    tone: "tone-letters",
    skill: "Bokstäver och ljud – grunden för att knäcka läskoden.",
  },
  rakna: {
    id: "rakna",
    title: "Räkna djuren",
    tagline: "Hur många ser du?",
    emoji: "🐞",
    tone: "tone-count",
    skill: "Antal och siffror – ett föremål, ett tal.",
  },
  plus: {
    id: "plus",
    title: "Plusbron",
    tagline: "Lägg ihop och hitta tiokamraterna!",
    emoji: "🌉",
    tone: "tone-plus",
    skill: "Addition och tiokamrater – som i lågstadiets matte.",
  },
};

export function isGameId(value: string): value is GameId {
  return (GAME_IDS as string[]).includes(value);
}

/** Words whose first letter is also their clear first sound. */
export const WORDS: { word: string; emoji: string }[] = [
  { word: "Apa", emoji: "🐒" },
  { word: "Banan", emoji: "🍌" },
  { word: "Bil", emoji: "🚗" },
  { word: "Drake", emoji: "🐉" },
  { word: "Elefant", emoji: "🐘" },
  { word: "Fisk", emoji: "🐟" },
  { word: "Fjäril", emoji: "🦋" },
  { word: "Groda", emoji: "🐸" },
  { word: "Gris", emoji: "🐷" },
  { word: "Hund", emoji: "🐶" },
  { word: "Häst", emoji: "🐴" },
  { word: "Igelkott", emoji: "🦔" },
  { word: "Jordgubbe", emoji: "🍓" },
  { word: "Katt", emoji: "🐱" },
  { word: "Ko", emoji: "🐄" },
  { word: "Lejon", emoji: "🦁" },
  { word: "Lampa", emoji: "💡" },
  { word: "Mus", emoji: "🐭" },
  { word: "Måne", emoji: "🌙" },
  { word: "Nalle", emoji: "🧸" },
  { word: "Nyckel", emoji: "🔑" },
  { word: "Orm", emoji: "🐍" },
  { word: "Ost", emoji: "🧀" },
  { word: "Penna", emoji: "✏️" },
  { word: "Päron", emoji: "🍐" },
  { word: "Raket", emoji: "🚀" },
  { word: "Ros", emoji: "🌹" },
  { word: "Sol", emoji: "☀️" },
  { word: "Tomat", emoji: "🍅" },
  { word: "Tåg", emoji: "🚂" },
  { word: "Uggla", emoji: "🦉" },
  { word: "Val", emoji: "🐋" },
  { word: "Vattenmelon", emoji: "🍉" },
  { word: "Yxa", emoji: "🪓" },
  { word: "Zebra", emoji: "🦓" },
  { word: "Åska", emoji: "⛈️" },
  { word: "Ägg", emoji: "🥚" },
  { word: "Öra", emoji: "👂" },
];

export const COUNT_THINGS: { emoji: string; plural: string }[] = [
  { emoji: "🍎", plural: "äpplen" },
  { emoji: "🐞", plural: "nyckelpigor" },
  { emoji: "🐟", plural: "fiskar" },
  { emoji: "🌸", plural: "blommor" },
  { emoji: "🍓", plural: "jordgubbar" },
  { emoji: "🐥", plural: "kycklingar" },
  { emoji: "🎈", plural: "ballonger" },
  { emoji: "⭐", plural: "stjärnor" },
  { emoji: "🐌", plural: "sniglar" },
  { emoji: "🍄", plural: "svampar" },
];

export type Sticker = { id: string; emoji: string; name: string };

/** Alliterating names: the friends themselves train first sounds. */
export const STICKERS: Sticker[] = [
  { id: "lejon", emoji: "🦁", name: "Lisa Lejon" },
  { id: "tiger", emoji: "🐯", name: "Tore Tiger" },
  { id: "panda", emoji: "🐼", name: "Pelle Panda" },
  { id: "koala", emoji: "🐨", name: "Kalle Koala" },
  { id: "rav", emoji: "🦊", name: "Rut Räv" },
  { id: "groda", emoji: "🐸", name: "Greta Groda" },
  { id: "blackfisk", emoji: "🐙", name: "Bosse Bläckfisk" },
  { id: "enhorning", emoji: "🦄", name: "Ella Enhörning" },
  { id: "skoldpadda", emoji: "🐢", name: "Sixten Sköldpadda" },
  { id: "giraff", emoji: "🦒", name: "Gunnar Giraff" },
  { id: "elefant", emoji: "🐘", name: "Elsa Elefant" },
  { id: "zebra", emoji: "🦓", name: "Zara Zebra" },
  { id: "delfin", emoji: "🐬", name: "Dennis Delfin" },
  { id: "fjaril", emoji: "🦋", name: "Frida Fjäril" },
  { id: "bi", emoji: "🐝", name: "Bella Bi" },
  { id: "pingvin", emoji: "🐧", name: "Pia Pingvin" },
  { id: "igelkott", emoji: "🦔", name: "Ivar Igelkott" },
  { id: "ekorre", emoji: "🐿️", name: "Ebba Ekorre" },
  { id: "dino", emoji: "🦕", name: "Dino Dinosaurie" },
  { id: "val", emoji: "🐳", name: "Vera Val" },
  { id: "flamingo", emoji: "🦩", name: "Fia Flamingo" },
  { id: "nyckelpiga", emoji: "🐞", name: "Nils Nyckelpiga" },
  { id: "drake", emoji: "🐲", name: "Dragan Drake" },
  { id: "mus", emoji: "🐭", name: "Mia Mus" },
];

export const PRAISE = ["Rätt!", "Snyggt!", "Bra jobbat!", "Toppen!", "Wow, rätt!", "Du är grym!"];
