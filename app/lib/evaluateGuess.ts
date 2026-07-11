import { GuessRecord } from "../types/GuessRecord";
import { PokemonData } from "../types/PokemonData";

const formatType = (typeName: string | null) => typeName ?? "none";

const getComparison = (
    guessedValue: number,
    secretValue: number,
    higherWord: string,
    lowerWord: string,
) => {
    if (guessedValue > secretValue) {
        return lowerWord;
    }

    if (guessedValue < secretValue) {
        return higherWord;
    }

    return "equal";
};

export const evaluateGuess = (
    guessedPokemon: PokemonData,
    secretPokemon: PokemonData,
): GuessRecord => {
    const type1Match = guessedPokemon.type1 === secretPokemon.type1;
    const type2Match = guessedPokemon.type2 === secretPokemon.type2;
    const evolutionStageMatch =
        guessedPokemon.evolutionStage === secretPokemon.evolutionStage;
    const canStillEvolveMatch =
        guessedPokemon.canStillEvolve === secretPokemon.canStillEvolve;
    const baseStatMatch =
        guessedPokemon.highestBaseStat === secretPokemon.highestBaseStat;

    const generationComparison = getComparison(
        guessedPokemon.generation,
        secretPokemon.generation,
        "higher",
        "lower",
    );

    const heightComparison = getComparison(
        guessedPokemon.height,
        secretPokemon.height,
        "taller",
        "shorter",
    );

    const guessedWeight = parseFloat(guessedPokemon.weightInPounds);
    const secretWeight = parseFloat(secretPokemon.weightInPounds);
    const weightComparison = getComparison(
        guessedWeight,
        secretWeight,
        "heavier",
        "lighter",
    );

    const isCorrect = guessedPokemon.name === secretPokemon.name;

    return {
        name: guessedPokemon.name,
        isCorrect,
        imageUrl: guessedPokemon.imageUrl,
        type1Correct: type1Match,
        type2Correct: type2Match,
        evolutionStageCorrect: evolutionStageMatch,
        canStillEvolveCorrect: canStillEvolveMatch,
        baseStatCorrect: baseStatMatch,
        generationCorrect: guessedPokemon.generation === secretPokemon.generation,
        heightCorrect: guessedPokemon.height === secretPokemon.height,
        weightCorrect: guessedWeight === secretWeight,
        canStillEvolveGuess: `${guessedPokemon.canStillEvolve ? "Can evolve" : "Cannot evolve"}`,
        weightGuess: `${weightComparison} (${guessedPokemon.weightInPounds})`,
        weightComparison,
        type1Guess: `${formatType(guessedPokemon.type1)}`,
        type2Guess: `${formatType(guessedPokemon.type2)}`,
        evolutionStageGuess: `${guessedPokemon.evolutionStage}`,
        baseStatGuess: `${guessedPokemon.highestBaseStat}`,
        generationGuess: `Gen ${guessedPokemon.generation}`,
        generationComparison,
        heightGuess: `${heightComparison} (${guessedPokemon.heightInFeetAndInches})`,
        heightComparison,
    };
};
