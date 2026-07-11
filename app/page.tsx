"use client";

import { SubmitEvent, useEffect, useState } from "react";

import { PokemonData } from "./types/PokemonData";
import { GuessRecord } from "./types/GuessRecord";
import { evaluateGuess } from "./lib/evaluateGuess";

import { PreviousGuesses } from "@/components/custom/previous-guesses";
import { PokemonGuessInput } from "@/components/custom/pokemon-guess-input";
import { GameSwitcher } from "@/components/custom/game-switcher";

import { fetchPokemonProfile } from "./lib/fetchPokemon";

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
  pokedexEntry: "",
};

export default function Home() {
  const [pokemonData, setPokemonData] =
    useState<PokemonData>(initialPokemonData);
  const [pokemonNames, setPokemonNames] = useState<string[]>([]);
  const [guessInput, setGuessInput] = useState("");
  const [guesses, setGuesses] = useState<GuessRecord[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuggestionsVisible, setIsSuggestionsVisible] = useState(false);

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

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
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
      const newGuess = evaluateGuess(guessedPokemon, pokemonData);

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
      <GameSwitcher activeGame="pokedle" />
      <h1 className="text-3xl font-bold mb-4">Pokédle</h1>
      <form onSubmit={handleSubmit} className="mt-6">
        <label htmlFor="pokemon-guess" className="block mb-2">
          Guess the Pokémon
        </label>
        <PokemonGuessInput
          value={guessInput}
          isSubmitting={isSubmitting}
          isSuggestionsVisible={isSuggestionsVisible}
          suggestions={filteredSuggestions}
          onValueChange={setGuessInput}
          onSuggestionsVisibilityChange={setIsSuggestionsVisible}
        />
      </form>

      {guesses.length > 0 && <PreviousGuesses guesses={guesses} />}
    </main>
  );
}
