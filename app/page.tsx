"use client";

import { FormEvent, useEffect, useState } from "react";
import { getEvolutionStage } from "./lib/evolution";

import { PokemonData } from "./types/PokemonData";
import { GuessRecord } from "./types/GuessRecord";
import { Card, CardContent } from "@/components/ui/card";

import {
  CircleX,
  CircleCheck,
  Ban,
  ArrowBigDown,
  ArrowBigUp,
} from "lucide-react";

const initialPokemonData: PokemonData = {
  name: "",
  type1: null,
  type2: null,
  evolutionStage: "Unknown",
  canStillEvolve: false,
  height: 0,
  heightInFeetAndInches: "",
  weightInPounds: "",
  highestBaseStat: "",
  generation: 0,
  imageUrl: "",
};

export default function Home() {
  const [pokemonData, setPokemonData] =
    useState<PokemonData>(initialPokemonData);
  const [pokemonNames, setPokemonNames] = useState<string[]>([]);
  const [guessInput, setGuessInput] = useState("");
  const [guesses, setGuesses] = useState<GuessRecord[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSecretDetails, setShowSecretDetails] = useState(false);

  const fetchPokemonProfile = async (
    nameOrId: string,
  ): Promise<PokemonData> => {
    const pokemonResponse = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${nameOrId.toLowerCase()}`,
    );
    const pokemon = await pokemonResponse.json();

    const speciesResponse = await fetch(pokemon.species.url);
    const species = await speciesResponse.json();

    const chainResponse = await fetch(species.evolution_chain.url);
    const evolutionChain = await chainResponse.json();

    const evolution = getEvolutionStage(evolutionChain.chain, pokemon.name);

    const highestBaseStat = pokemon.stats.reduce(
      (
        max: { base_stat: number; stat: { name: string } },
        stat: { base_stat: number; stat: { name: string } },
      ) => (stat.base_stat > max.base_stat ? stat : max),
      pokemon.stats[0],
    );

    const generationParts =
      species.generation?.url?.split("/").filter(Boolean) ?? [];
    const generation =
      generationParts.length > 0
        ? Number(generationParts[generationParts.length - 1])
        : 0;

    const heightInInches = pokemon.height * 3.937007874015748;
    const totalInches = Math.round(heightInInches);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    const heightInFeetAndInches = `${feet}'${inches}"`;
    const weightInPounds = (pokemon.weight / 4.536).toFixed(2);

    return {
      name: pokemon.name,
      type1: pokemon.types[0]?.type.name ?? null,
      type2: pokemon.types[1]?.type.name ?? null,
      evolutionStage: evolution.stage,
      canStillEvolve: evolution.canStillEvolve,
      height: pokemon.height,
      heightInFeetAndInches,
      weightInPounds: `${weightInPounds} lbs`,
      highestBaseStat: highestBaseStat.stat.name,
      generation,
      imageUrl:
        pokemon.sprites.other?.showdown?.front_default ||
        pokemon.sprites.front_default ||
        "",
    };
  };

  useEffect(() => {
    const fetchSecretPokemonData = async () => {
      try {
        const secretPokemon = await fetchPokemonProfile(
          String(Math.floor(Math.random() * 1024) + 1),
        );
        setPokemonData(secretPokemon);
      } catch (error) {
        console.error("Error fetching secret Pokemon data:", error);
      }
    };

    const fetchPokemonNames = async () => {
      try {
        const response = await fetch(
          "https://pokeapi.co/api/v2/pokemon?limit=1025",
        );
        const data = await response.json();
        setPokemonNames(
          data.results.map((entry: { name: string }) => entry.name),
        );
      } catch (error) {
        console.error("Error fetching Pokémon names:", error);
      }
    };

    void fetchSecretPokemonData();
    void fetchPokemonNames();
  }, []);

  const filteredSuggestions = guessInput.trim()
    ? pokemonNames
        .filter((name) =>
          name.toLowerCase().includes(guessInput.trim().toLowerCase()),
        )
        .slice(0, 8)
    : [];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedGuess = guessInput.trim().toLowerCase();
    const exactMatch = pokemonNames.find(
      (name) => name.toLowerCase() === normalizedGuess,
    );

    if (!exactMatch) {
      return;
    }

    const alreadyGuessed = guesses.some((guess) => guess.name === exactMatch);
    if (alreadyGuessed) {
      return;
    }

    setIsSubmitting(true);

    try {
      const guessedPokemon = await fetchPokemonProfile(exactMatch);

      const type1Match = guessedPokemon.type1 === pokemonData.type1;
      const type2Match = guessedPokemon.type2 === pokemonData.type2;
      const evolutionStageMatch =
        guessedPokemon.evolutionStage === pokemonData.evolutionStage;
      const canStillEvolveMatch =
        guessedPokemon.canStillEvolve === pokemonData.canStillEvolve;
      const baseStatMatch =
        guessedPokemon.highestBaseStat === pokemonData.highestBaseStat;

      const generationComparison =
        guessedPokemon.generation > pokemonData.generation
          ? "lower"
          : guessedPokemon.generation < pokemonData.generation
            ? "higher"
            : "equal";

      const heightComparison =
        guessedPokemon.height > pokemonData.height
          ? "shorter"
          : guessedPokemon.height < pokemonData.height
            ? "taller"
            : "equal";

      const weightComparison =
        parseFloat(guessedPokemon.weightInPounds) >
        parseFloat(pokemonData.weightInPounds)
          ? "lighter"
          : parseFloat(guessedPokemon.weightInPounds) <
              parseFloat(pokemonData.weightInPounds)
            ? "heavier"
            : "equal";

      const formatType = (typeName: string | null) => typeName ?? "none";
      const isCorrect = guessedPokemon.name === pokemonData.name;

      const newGuess: GuessRecord = {
        name: guessedPokemon.name,
        isCorrect,
        imageUrl: guessedPokemon.imageUrl,
        type1Correct: type1Match,
        type2Correct: type2Match,
        evolutionStageCorrect: evolutionStageMatch,
        canStillEvolveCorrect: canStillEvolveMatch,
        baseStatCorrect: baseStatMatch,
        generationCorrect: guessedPokemon.generation === pokemonData.generation,
        heightCorrect: guessedPokemon.height === pokemonData.height,
        weightCorrect:
          parseFloat(guessedPokemon.weightInPounds) ===
          parseFloat(pokemonData.weightInPounds),
        canStillEvolveGuess: `${guessedPokemon.canStillEvolve ? "Can evolve" : "Cannot evolve"}`,
        weightGuess: `${weightComparison} (${guessedPokemon.weightInPounds})`,
        weightComparison: `${weightComparison}`,
        type1Guess: `${formatType(guessedPokemon.type1)}`,
        type2Guess: `${formatType(guessedPokemon.type2)}`,
        evolutionStageGuess: `${guessedPokemon.evolutionStage}`,
        baseStatGuess: `${guessedPokemon.highestBaseStat}`,
        generationGuess: `Gen ${guessedPokemon.generation}`,
        generationComparison: `${generationComparison}`,
        heightGuess: `${heightComparison} (${guessedPokemon.heightInFeetAndInches})`,
        heightComparison: `${heightComparison}`,
      };

      setGuesses((previousGuesses) => [...previousGuesses, newGuess]);
      setGuessInput("");
    } catch (error) {
      console.error("Error comparing guess:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen p-8">
      <h1>Pokédle</h1>
      <button
        type="button"
        onClick={() => setShowSecretDetails((current) => !current)}
        className="mb-4">
        {showSecretDetails ? "Hide secret details" : "Reveal secret details"}
      </button>
      {showSecretDetails && (
        <div className="mb-4">
          <p>
            Types: {pokemonData.type1 ? `${pokemonData.type1}` : "Loading..."}
            {pokemonData.type2 ? ` / ${pokemonData.type2}` : ""}
          </p>
          <p>Height: {pokemonData.heightInFeetAndInches}</p>
          <p>Weight: {pokemonData.weightInPounds}</p>
          <p>Highest base stat: {pokemonData.highestBaseStat}</p>
          <p>Generation: {pokemonData.generation}</p>
          <p>Stage: {pokemonData.evolutionStage}</p>
          <p>
            Can still evolve: {pokemonData.canStillEvolve ? "true" : "false"}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6">
        <label htmlFor="pokemon-guess" className="block mb-2">
          Guess the Pokémon
        </label>
        <input
          id="pokemon-guess"
          type="text"
          value={guessInput}
          onChange={(event) => setGuessInput(event.target.value)}
          placeholder="Start typing a Pokémon name"
          autoComplete="off"
          className="w-70 p-2"
        />
        {filteredSuggestions.length > 0 && (
          <ul className="list-none p-0 mt-1 border border-gray-300 w-70">
            {filteredSuggestions.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => setGuessInput(name)}
                  className="w-full text-left p-2 border-0 bg-transparent cursor-pointer">
                  {name}
                </button>
              </li>
            ))}
          </ul>
        )}
        <button type="submit" disabled={isSubmitting} className="mt-3">
          {isSubmitting ? "Checking..." : "Submit Guess"}
        </button>
      </form>

      {guesses.length > 0 && (
        <div className="mt-6">
          <h2>Previous guesses</h2>
          <div className="flex flex-col gap-4">
            {guesses.map((guess, index) => {
              const cards = [
                {
                  label: "Pokemon",
                  value: guess.imageUrl ? (
                    <img
                      src={guess.imageUrl}
                      alt={guess.name}
                      className="w-22 h-22"
                    />
                  ) : (
                    "-"
                  ),
                  correct: guess.isCorrect,
                  subtext: guess.name,
                },
                {
                  label: "Type 1",
                  value: (
                    <img
                      src={"/icons/" + guess.type1Guess + ".svg"}
                      alt={guess.type1Guess}
                      className="w-22 h-22"
                    />
                  ),
                  correct: guess.type1Correct,
                  subtext: guess.type1Guess,
                },
                {
                  label: "Type 2",
                  value:
                    guess.type2Guess === "none" ? (
                      <Ban className="w-22 h-22" />
                    ) : (
                      <img
                        src={"/icons/" + guess.type2Guess + ".svg"}
                        alt={guess.type2Guess}
                        className="w-22 h-22"
                      />
                    ),
                  correct: guess.type2Correct,
                  subtext: guess.type2Guess,
                },
                {
                  label: "Evo Stage",
                  value: guess.evolutionStageCorrect ? (
                    <CircleCheck className="w-22 h-22" />
                  ) : (
                    <CircleX className="w-22 h-22" />
                  ),
                  correct: guess.evolutionStageCorrect,
                  subtext: guess.evolutionStageGuess,
                },
                {
                  label: "Can Evolve",
                  value: guess.canStillEvolveCorrect ? (
                    <CircleCheck className="w-22 h-22" />
                  ) : (
                    <CircleX className="w-22 h-22" />
                  ),
                  correct: guess.canStillEvolveCorrect,
                  subtext: guess.canStillEvolveGuess,
                },
                {
                  label: "Highest Stat",
                  value: guess.baseStatCorrect ? (
                    <CircleCheck className="w-22 h-22" />
                  ) : (
                    <CircleX className="w-22 h-22" />
                  ),
                  correct: guess.baseStatCorrect,
                  subtext: guess.baseStatGuess,
                },
                {
                  label: "Generation",
                  value: guess.generationCorrect ? (
                    <CircleCheck className="w-22 h-22" />
                  ) : guess.generationComparison === "higher" ? (
                    <ArrowBigUp className="w-22 h-22" />
                  ) : (
                    <ArrowBigDown className="w-22 h-22" />
                  ),
                  correct: guess.generationCorrect,
                  subtext: guess.generationGuess,
                },
                {
                  label: "Height",
                  value: guess.heightCorrect ? (
                    <CircleCheck className="w-22 h-22" />
                  ) : guess.heightComparison === "taller" ? (
                    <ArrowBigUp className="w-22 h-22" />
                  ) : (
                    <ArrowBigDown className="w-22 h-22" />
                  ),
                  correct: guess.heightCorrect,
                  subtext: guess.heightGuess,
                },
                {
                  label: "Weight",
                  value: guess.weightCorrect ? (
                    <CircleCheck className="w-22 h-22" />
                  ) : guess.weightComparison === "heavier" ? (
                    <ArrowBigUp className="w-22 h-22" />
                  ) : (
                    <ArrowBigDown className="w-22 h-22" />
                  ),
                  correct: guess.weightCorrect,
                  subtext: guess.weightGuess,
                },
              ];

              return (
                <div key={`${guess.name}-${index}`}>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {cards.map((card) => (
                      <Card
                        key={card.label}
                        className="w-36 shrink-0 flex flex-col justify-start p-2"
                        style={{
                          backgroundColor: card.correct ? "#068e4a" : "#f84c4c",
                          borderColor: card.correct ? "#068e4a" : "#f84c4c",
                          color: "white",
                        }}>
                        <CardContent className="flex flex-col h-fill items-center justify-center text-center gap-1.5">
                          <strong className="text-xs uppercase">
                            {card.label}
                          </strong>
                          <div className="text-sm leading-relaxed">
                            {card.value}
                          </div>
                          {card.subtext && (
                            <strong className="text-xs mt-1 uppercase">
                              {card.subtext}
                            </strong>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}
