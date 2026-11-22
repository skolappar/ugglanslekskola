import { createFileRoute, notFound } from "@tanstack/react-router";
import { GAMES, isGameId } from "@/lib/game/content";
import { GameBoard } from "@/components/game/GameBoard";

export const Route = createFileRoute("/spel/$spel")({
  loader: ({ params }) => {
    if (!isGameId(params.spel)) throw notFound();
    return { game: params.spel };
  },
  head: ({ params }) => {
    const g = isGameId(params.spel) ? GAMES[params.spel] : null;
    const title = g ? `${g.title} – Ugglans Lekskola` : "Spel – Ugglans Lekskola";
    const description = g ? `${g.tagline} ${g.skill}` : "Lärospel för 5–7 år.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: GamePage,
});

function GamePage() {
  const { game } = Route.useLoaderData();
  return <GameBoard key={game} game={game} />;
}
