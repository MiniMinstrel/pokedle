"use client";

import { FormEvent, useEffect, useState } from "react";
import { getEvolutionStage } from "./lib/evolution";

import { PokemonData } from "./types/PokemonData";
import { GuessRecord } from "./types/GuessRecord";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

import {
  CircleX,
  CircleCheck,
  Ban,
  ArrowBigDown,
  ArrowBigUp,
} from "lucide-react";

import { motion } from "motion/react";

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
  const [isSuggestionsVisible, setIsSuggestionsVisible] = useState(false);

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

  const filteredSuggestions =
    guessInput.trim() && isSuggestionsVisible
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

      setGuesses((previousGuesses) => [newGuess, ...previousGuesses]);
      setGuessInput("");
    } catch (error) {
      console.error("Error comparing guess:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen p-8 max-w-screen flex flex-col justify-start">
      <h1 className="text-3xl font-bold mb-4">Pokédle</h1>
      <form onSubmit={handleSubmit} className="mt-6">
        <label htmlFor="pokemon-guess" className="block mb-2">
          Guess the Pokémon
        </label>
        <div className="flex items-start gap-2">
          <div className="w-70">
            <Combobox
              value={guessInput}
              inputValue={guessInput}
              open={isSuggestionsVisible}
              onOpenChange={setIsSuggestionsVisible}
              onValueChange={(value) => {
                const nextValue = value ?? "";
                setGuessInput(nextValue);
                setIsSuggestionsVisible(false);
              }}
              onInputValueChange={(value) => {
                setGuessInput(value);
                setIsSuggestionsVisible(value.trim().length > 0);
              }}>
              <ComboboxInput
                id="pokemon-guess"
                placeholder="Start typing a Pokémon name"
                autoComplete="off"
                className="w-full"
                onFocus={() => {
                  if (guessInput.trim()) {
                    setIsSuggestionsVisible(true);
                  }
                }}
                onBlur={() => setIsSuggestionsVisible(false)}
              />
              {filteredSuggestions.length > 0 ? (
                <ComboboxContent>
                  <ComboboxList>
                    {filteredSuggestions.map((name) => (
                      <ComboboxItem key={name} value={name}>
                        {name}
                      </ComboboxItem>
                    ))}
                  </ComboboxList>
                </ComboboxContent>
              ) : (
                <ComboboxContent>
                  <ComboboxList>
                    {[
                      "eevee",
                      "lucario",
                      "gardevoir",
                      "dragonite",
                      "pikachu",
                      "charizard",
                    ].map((name) => (
                      <ComboboxItem key={name} value={name}>
                        {name}
                      </ComboboxItem>
                    ))}
                  </ComboboxList>
                </ComboboxContent>
              )}
            </Combobox>
          </div>
          <Button type="submit" disabled={isSubmitting} className="mt-0">
            {isSubmitting ? "Checking..." : "Submit Guess"}
          </Button>
        </div>
      </form>

      {guesses.length > 0 && (
        <div className="mt-6 w-full">
          <h2 className="text-2xl font-bold mb-4">Previous Guesses</h2>
          <div className="flex flex-col gap-4">
            {guesses.map((guess) => {
              const cards = [
                {
                  label: "Pokemon",
                  value: guess.imageUrl ? (
                    <img
                      src={guess.imageUrl}
                      alt={guess.name}
                      className="w-22 h-22 aspect-square object-contain"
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
                      className="w-22 h-22 drop-shadow-sm drop-shadow-neutral-950"
                    />
                  ),
                  correct: guess.type1Correct,
                  subtext: guess.type1Guess,
                },
                {
                  label: "Type 2",
                  value:
                    guess.type2Guess === "none" ? (
                      <Ban className="w-18 h-18" />
                    ) : (
                      <img
                        src={"/icons/" + guess.type2Guess + ".svg"}
                        alt={guess.type2Guess}
                        className="w-22 h-22 drop-shadow-sm drop-shadow-neutral-950"
                      />
                    ),
                  correct: guess.type2Correct,
                  subtext: guess.type2Guess,
                },
                {
                  label: "Evo Stage",
                  value: guess.evolutionStageCorrect ? (
                    <CircleCheck className="w-18 h-18" />
                  ) : (
                    <CircleX className="w-18 h-18" />
                  ),
                  correct: guess.evolutionStageCorrect,
                  subtext: guess.evolutionStageGuess,
                },
                {
                  label: "Can Evolve",
                  value: guess.canStillEvolveCorrect ? (
                    <CircleCheck className="w-18 h-18" />
                  ) : (
                    <CircleX className="w-18 h-18" />
                  ),
                  correct: guess.canStillEvolveCorrect,
                  subtext: guess.canStillEvolveGuess,
                },
                {
                  label: "Highest Stat",
                  value: guess.baseStatCorrect ? (
                    <CircleCheck className="w-18 h-18" />
                  ) : (
                    <CircleX className="w-18 h-18" />
                  ),
                  correct: guess.baseStatCorrect,
                  subtext: guess.baseStatGuess,
                },
                {
                  label: "Generation",
                  value: guess.generationCorrect ? (
                    <CircleCheck className="w-18 h-18" />
                  ) : guess.generationComparison === "higher" ? (
                    <ArrowBigUp className="w-18 h-18" />
                  ) : (
                    <ArrowBigDown className="w-18 h-18" />
                  ),
                  correct: guess.generationCorrect,
                  subtext: guess.generationGuess,
                },
                {
                  label: "Height",
                  value: guess.heightCorrect ? (
                    <CircleCheck className="w-18 h-18" />
                  ) : guess.heightComparison === "taller" ? (
                    <ArrowBigUp className="w-18 h-18" />
                  ) : (
                    <ArrowBigDown className="w-18 h-18" />
                  ),
                  correct: guess.heightCorrect,
                  subtext: guess.heightGuess,
                },
                {
                  label: "Weight",
                  value: guess.weightCorrect ? (
                    <CircleCheck className="w-18 h-18" />
                  ) : guess.weightComparison === "heavier" ? (
                    <ArrowBigUp className="w-18 h-18" />
                  ) : (
                    <ArrowBigDown className="w-18 h-18" />
                  ),
                  correct: guess.weightCorrect,
                  subtext: guess.weightGuess,
                },
              ];

              return (
                <div key={guess.name}>
                  <div className="flex gap-3 overflow-x-auto overflow-y-hidden pb-2">
                    {cards.map((card, index) => (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="h-46"
                        key={`${card.label}-${guess.name}`}>
                        <Card
                          key={`${card.label}-${guess.name}`}
                          className="h-full w-28 shrink-0 flex flex-col justify-start p-2"
                          style={{
                            backgroundColor: card.correct
                              ? "#068e4a"
                              : "#f84c4c",
                            borderColor: card.correct ? "#068e4a" : "#f84c4c",
                            color: "white",
                          }}>
                          <CardContent className="flex h-full flex-col items-center justify-center text-center gap-1.5">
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
                      </motion.div>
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
