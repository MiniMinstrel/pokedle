export type EvolutionStageResult = {
    stage: string;
    canStillEvolve: boolean;
    depth: number;
};

type EvolutionChainLink = {
    species?: {
        name?: string | null;
    };
    evolves_to?: EvolutionChainLink[];
};

export function getEvolutionStage(
    chain: EvolutionChainLink | null | undefined,
    pokemonName: string
): EvolutionStageResult {
    const target = pokemonName.trim().toLowerCase();

    if (!chain) {
        return { stage: "Unknown", canStillEvolve: false, depth: -1 };
    }

    const visit = (
        node: EvolutionChainLink | null | undefined,
        depth: number
    ): EvolutionStageResult | null => {
        if (!node) {
            return null;
        }

        const currentName = node.species?.name?.toLowerCase();

        if (currentName === target) {
            const canStillEvolve = (node.evolves_to?.length ?? 0) > 0;

            if (depth === 0) {
                return { stage: "Basic", canStillEvolve, depth };
            }

            return { stage: `Stage ${depth}`, canStillEvolve, depth };
        }

        for (const next of node.evolves_to ?? []) {
            const found = visit(next, depth + 1);
            if (found) {
                return found;
            }
        }

        return null;
    };

    return visit(chain, 0) ?? { stage: "Unknown", canStillEvolve: false, depth: -1 };
}
