export interface PokemonData {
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
    pokedexEntry: string;
};