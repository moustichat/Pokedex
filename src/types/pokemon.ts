export type PokemonSummary = {
  id: number;
  name: string;
  types: string[];
};

export type PokemonDetail = {
  id: number;
  name: string;
  types: string[];
  abilities: string[];
  height: number;
  weight: number;
  baseExperience: number | null;
  stats: Array<{ name: string; value: number }>;
  sprites: {
    frontDefault: string | null;
    frontShiny: string | null;
    animated?: { front_default?: string | null };
  };
};

export type PokemonEvolutionNode = {
  name: string;
  url: string;
  evolvesTo: PokemonEvolutionNode[];
};

export type PokemonTypeSummary = {
  id: number;
  name: string;
  color: string;
};