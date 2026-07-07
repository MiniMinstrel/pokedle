"use client";

import { FormEvent, useEffect, useState } from "react";
import { getEvolutionStage } from "./lib/evolution";

type PokemonData = {
  name: string;
  type1: string | null;
  type2: string | null;
  evolutionStage: string;
  canStillEvolve: boolean;
  height: number;
  heightInFeetAndInches: string;
  weightInPounds: string;
  highestBaseStat: string;
  generation: number;
  imageUrl: string;
};

type GuessRecord = {
  name: string;
  isCorrect: boolean;
  imageUrl: string;
  type1Comparison: string;
  type2Comparison: string;
  evolutionStageComparison: string;
  canStillEvolveComparison: string;
  baseStatComparison: string;
  generationComparison: string;
  heightComparison: string;
  weightComparison: string;
};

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
  const [feedback, setFeedback] = useState("");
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
      imageUrl: pokemon.sprites.other?.showdown?.front_default || "",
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

    if (!pokemonData.name) {
      setFeedback("The secret Pokémon is still loading.");
      return;
    }

    const normalizedGuess = guessInput.trim().toLowerCase();
    const exactMatch = pokemonNames.find(
      (name) => name.toLowerCase() === normalizedGuess,
    );

    if (!exactMatch) {
      setFeedback("Please choose a Pokémon from the list.");
      return;
    }

    const alreadyGuessed = guesses.some((guess) => guess.name === exactMatch);
    if (alreadyGuessed) {
      setFeedback("You already guessed that Pokémon.");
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
        canStillEvolveComparison: `${canStillEvolveMatch ? "correct" : "wrong"} (${guessedPokemon.canStillEvolve ? "true" : "false"})`,
        weightComparison: `${weightComparison} (${guessedPokemon.weightInPounds})`,
        type1Comparison: `${type1Match ? "correct" : "wrong"} (${formatType(guessedPokemon.type1)})`,
        type2Comparison: `${type2Match ? "correct" : "wrong"} (${formatType(guessedPokemon.type2)})`,
        evolutionStageComparison: `${evolutionStageMatch ? "correct" : "wrong"} (${guessedPokemon.evolutionStage})`,
        baseStatComparison: `${baseStatMatch ? "correct" : "wrong"} (${guessedPokemon.highestBaseStat})`,
        generationComparison: `${generationComparison} (${guessedPokemon.generation})`,
        heightComparison: `${heightComparison} (${guessedPokemon.heightInFeetAndInches})`,
      };

      setGuesses((previousGuesses) => [...previousGuesses, newGuess]);
      setGuessInput("");

      if (isCorrect) {
        setFeedback(`Correct! It was ${pokemonData.name}.`);
      } else {
        setFeedback(
          `Not quite. Type 1: ${newGuess.type1Comparison}; Type 2: ${newGuess.type2Comparison}; Evolution stage: ${newGuess.evolutionStageComparison}; Can still evolve: ${newGuess.canStillEvolveComparison}; Base stat: ${newGuess.baseStatComparison}; Generation: ${newGuess.generationComparison}; Height: ${newGuess.heightComparison}; Weight: ${newGuess.weightComparison}`,
        );
      }
    } catch (error) {
      console.error("Error comparing guess:", error);
      setFeedback("Something went wrong while checking that guess.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "2rem",
        fontFamily: "Arial, sans-serif",
      }}>
      <h1>Pokédle</h1>
      <button
        type="button"
        onClick={() => setShowSecretDetails((current) => !current)}
        style={{ marginBottom: "1rem" }}>
        {showSecretDetails ? "Hide secret details" : "Reveal secret details"}
      </button>
      {showSecretDetails && (
        <div style={{ marginBottom: "1rem" }}>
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

      <form onSubmit={handleSubmit} style={{ marginTop: "1.5rem" }}>
        <label
          htmlFor="pokemon-guess"
          style={{ display: "block", marginBottom: "0.5rem" }}>
          Guess the Pokémon
        </label>
        <input
          id="pokemon-guess"
          type="text"
          value={guessInput}
          onChange={(event) => setGuessInput(event.target.value)}
          placeholder="Start typing a Pokémon name"
          autoComplete="off"
          style={{ width: "280px", padding: "0.5rem" }}
        />
        {filteredSuggestions.length > 0 && (
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: "0.25rem 0 0",
              border: "1px solid #ccc",
              width: "280px",
            }}>
            {filteredSuggestions.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => setGuessInput(name)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "0.5rem",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}>
                  {name}
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          style={{ marginTop: "0.75rem" }}>
          {isSubmitting ? "Checking..." : "Submit Guess"}
        </button>
      </form>

      {guesses.length > 0 && (
        <div style={{ marginTop: "1.5rem" }}>
          <h2>Previous guesses</h2>
          <ul>
            {guesses.map((guess, index) => (
              <li
                key={`${guess.name}-${index}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  marginBottom: "0.75rem",
                  padding: "0.75rem",
                  borderRadius: "0.5rem",
                  backgroundColor: guess.isCorrect ? "#068e4a" : "#f84c4c",
                }}>
                {guess.imageUrl && (
                  <img
                    src={guess.imageUrl}
                    alt={guess.name}
                    style={{ width: "40px", height: "40px" }}
                  />
                )}
                <span>
                  <strong>{guess.name}</strong>: Type 1 {guess.type1Comparison};
                  Type 2 {guess.type2Comparison}; Evolution stage{" "}
                  {guess.evolutionStageComparison}; Can still evolve{" "}
                  {guess.canStillEvolveComparison}; Base stat{" "}
                  {guess.baseStatComparison}; Generation{" "}
                  {guess.generationComparison}; Height {guess.heightComparison};
                  Weight {guess.weightComparison}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
