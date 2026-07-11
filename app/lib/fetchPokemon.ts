import { PokemonData } from "../types/PokemonData";
import { getEvolutionStage } from "./evolution";


export const fetchPokemonProfile = async (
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

    let pokedexEntry = species.flavor_text_entries.find(
        (entry: { language: { name: string } }) => entry.language.name === "en",
    );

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
        pokedexEntry: pokedexEntry ? pokedexEntry.flavor_text : "No entry available.",
    };
};