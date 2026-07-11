"use client";

import { useEffect, useMemo, useState } from "react";
import { DragDropProvider, useDraggable, useDroppable } from "@dnd-kit/react";

import { GameSwitcher } from "@/components/custom/game-switcher";
import { fetchPokemonProfile } from "@/app/lib/fetchPokemon";
import { PokemonData } from "@/app/types/PokemonData";

const generationLabels = [
  "Gen I",
  "Gen II",
  "Gen III",
  "Gen IV",
  "Gen V",
  "Gen VI",
  "Gen VII",
  "Gen VIII",
  "Gen IX",
] as const;

function DraggablePokemonCard({ pokemon }: { pokemon: PokemonData }) {
  const { ref, isDragging } = useDraggable({
    id: pokemon.name,
    data: { pokemon },
  });

  return (
    <div
      ref={ref}
      className={`w-1/3 cursor-grab rounded-xl border border-border bg-card p-4 shadow-sm transition-all ${
        isDragging ? "scale-105 opacity-70" : "hover:-translate-y-0.5"
      }`}
      aria-label={`Draggable pokemon ${pokemon.name}`}>
      <div className="flex items-center gap-3">
        {pokemon.imageUrl ? (
          <img
            src={pokemon.imageUrl}
            alt={pokemon.name}
            className="h-24 w-24"
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-muted text-xs uppercase">
            ?
          </div>
        )}
        <div className="flex flex-col">
          <span className="font-semibold capitalize">{pokemon.name}</span>
        </div>
      </div>
      <p className="mt-3 text-sm italic text-muted-foreground">
        {pokemon.pokedexEntry.replace(/\f/g, " ").replace(/\n/g, " ")}
      </p>
    </div>
  );
}

function DropZone({
  generation,
  assignedPokemon,
}: {
  generation: number;
  assignedPokemon: PokemonData | null;
}) {
  const { ref, isDropTarget } = useDroppable({
    id: `generation-${generation}`,
    data: { generation },
  });

  return (
    <div
      ref={ref}
      className={`rounded-2xl border-2 p-4 transition-all ${
        isDropTarget
          ? "border-primary bg-primary/10"
          : "border-dashed border-muted-foreground/40 bg-background/70"
      }`}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">
          {generationLabels[generation - 1] ?? `Gen ${generation}`}
        </h2>
      </div>
      {assignedPokemon ? (
        <div
          className={`rounded-xl min-h-24 min-w-20 border border-border 
        ${assignedPokemon.generation === generation ? "border-green-500" : "border-red-500"} p-3`}>
          <div className="flex justify-center gap-3">
            <img
              src={assignedPokemon.imageUrl}
              alt={assignedPokemon.name}
              className="h-20 w-20"
            />
          </div>
        </div>
      ) : (
        <div className="flex min-h-24 min-w-20 items-center justify-center rounded-xl border border-dashed border-border/60 text-sm text-muted-foreground">
          Drag a Pokémon here
        </div>
      )}
    </div>
  );
}

export default function PokeSortPage() {
  const [pokemon, setPokemon] = useState<PokemonData | null>(null);
  const [answers, setAnswers] = useState<Record<number, PokemonData | null>>(
    {},
  );
  const [score, setScore] = useState(0);

  const loadPokemon = async () => {
    const randomPokemonId = String(Math.floor(Math.random() * 1024) + 1);
    const profile = await fetchPokemonProfile(randomPokemonId);
    setPokemon(profile);
    setAnswers({});
    setScore(0);
  };

  useEffect(() => {
    void loadPokemon();
  }, []);

  const handleDrop = (generation: number, droppedPokemon: PokemonData) => {
    setAnswers((prev) => ({ ...prev, [generation]: droppedPokemon }));
  };

  return (
    <main className="min-h-screen bg-background p-6 text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col">
        <GameSwitcher activeGame="pokesort" />

        <section className="rounded-3xl border border-border bg-card/80 p-6 shadow-sm">
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between"></div>

          {pokemon ? (
            <DragDropProvider
              onDragEnd={(event) => {
                if (event.canceled) return;

                const targetGeneration = Number(
                  event.operation.target?.id
                    ?.toString()
                    .replace("generation-", "") ?? 0,
                );
                const droppedPokemon = event.operation.source?.data?.pokemon as
                  | PokemonData
                  | undefined;

                if (targetGeneration > 0 && droppedPokemon) {
                  handleDrop(targetGeneration, droppedPokemon);
                }
              }}>
              <div className="flex flex-col justify-center items-center gap-6">
                <DraggablePokemonCard pokemon={pokemon} />
                <div className="">
                  <div className="md:flex md:flex-row grid grid-cols-3 gap-3">
                    {Array.from({ length: 9 }, (_, index) => {
                      const generation = index + 1;
                      return (
                        <DropZone
                          key={generation}
                          generation={generation}
                          assignedPokemon={answers[generation] ?? null}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-border bg-card/70 px-4 py-3 text-sm">
                    <span className="text-muted-foreground">Score</span>
                    <span className="font-semibold">{score}/9</span>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => void loadPokemon()}
                      className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted">
                      New challenge
                    </button>
                  </div>
                </div>
              </div>
            </DragDropProvider>
          ) : (
            <p className="text-sm text-muted-foreground">
              Loading a fresh Pokémon challenge…
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
