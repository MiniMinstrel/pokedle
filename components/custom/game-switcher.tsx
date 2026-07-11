import Link from "next/link";

import { cn } from "@/lib/utils";

type Game = "pokedle" | "pokesort";

interface GameSwitcherProps {
  activeGame: Game;
}

export function GameSwitcher({ activeGame }: GameSwitcherProps) {
  const linkClasses = (game: Game) =>
    cn(
      "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
      activeGame === game
        ? "bg-foreground text-background"
        : "bg-background/70 text-foreground hover:bg-muted",
    );

  return (
    <nav className="mb-6 flex items-center gap-2 self-start">
      <Link href="/" className={linkClasses("pokedle")}>
        Pokédle
      </Link>
      <Link href="/pokesort" className={linkClasses("pokesort")}>
        PokeSort
      </Link>
    </nav>
  );
}
