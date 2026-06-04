import { buildApiUrl } from "@/config/api";
import {
  PokemonDetail,
  PokemonEvolutionNode,
  PokemonSummary,
  PokemonTypeSummary,
} from "@/types/pokemon";

type PokemonListResponse = {
  pokemons: Array<{
    id: number;
    name: string;
    types?: string | string[];
  }>;
};

type PokemonDetailResponse = {
  id: number;
  name: string;
  types: string[];
  abilities: string[];
  height: number;
  weight: number;
  base_experience: number | null;
  stats: Array<{ name: string; value: number }>;
  sprites: {
    front_default: string | null;
    front_shiny: string | null;
    animated?: { front_default?: string | null };
  };
};

type PokemonEvolutionResponse = {
  chain: EvolutionApiNode | null;
};

type EvolutionApiNode = {
  species: { name: string; url: string };
  evolves_to: EvolutionApiNode[];
};

type PokemonTypesResponse = {
  types: Array<{
    id: number;
    name: string;
    url: string;
    color: string;
  }>;
};

function parseTypes(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
    } catch {
      return [];
    }
  }

  return [];
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(buildApiUrl(path));

  if (!response.ok) {
    throw new Error(`Requête API échouée (${response.status})`);
  }

  return response.json() as Promise<T>;
}

async function fetchJsonFromUrl<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Requête API échouée (${response.status})`);
  }

  return response.json() as Promise<T>;
}

function normalizePokemonSummary(payload: { id: number; name: string; types?: string | string[] }): PokemonSummary {
  return {
    id: payload.id,
    name: payload.name,
    types: parseTypes(payload.types),
  };
}

function normalizeEvolutionNode(node: EvolutionApiNode | null | undefined): PokemonEvolutionNode | null {
  if (!node || !node.species || typeof node.species.name !== "string" || typeof node.species.url !== "string") {
    return null;
  }

  return {
    name: node.species.name,
    url: node.species.url,
    evolvesTo: Array.isArray(node.evolves_to)
      ? node.evolves_to.map(normalizeEvolutionNode).filter((child): child is PokemonEvolutionNode => child !== null)
      : [],
  };
}

export async function fetchPokemonList({
  limit = 24,
  offset = 0,
  search,
  type,
}: {
  limit?: number;
  offset?: number;
  search?: string;
  type?: string;
} = {}): Promise<PokemonSummary[]> {
  const query = new URLSearchParams();
  query.set("limit", String(limit));
  query.set("offset", String(offset));

  if (search) {
    query.set("search", search);
  }

  if (type) {
    query.set("type", type);
  }

  const response = await fetchJson<PokemonListResponse>(`/api/pokemons?${query.toString()}`);
  return response.pokemons.map(normalizePokemonSummary);
}

export async function fetchPokemonById(id: number): Promise<PokemonDetail> {
  const response = await fetchJson<PokemonDetailResponse>(`/api/pokemons/${id}`);

  return {
    id: response.id,
    name: response.name,
    types: response.types,
    abilities: response.abilities,
    height: response.height,
    weight: response.weight,
    baseExperience: response.base_experience,
    stats: response.stats,
    sprites: {
      frontDefault: response.sprites.front_default,
      frontShiny: response.sprites.front_shiny,
      animated: response.sprites.animated,
    },
  };
}

export async function fetchPokemonEvolutionChain(id: number): Promise<PokemonEvolutionNode | null> {
  try {
    const response = await fetchJson<PokemonEvolutionResponse>(`/api/pokemons/${id}/evolution`);
    const normalized = normalizeEvolutionNode(response.chain);
    if (normalized) {
      return normalized;
    }
  } catch {
    // Fallback direct vers PokeAPI si le backend local ne renvoie rien.
  }

  const species = await fetchJsonFromUrl<{ evolution_chain: { url: string } | null }>(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
  const chainUrl = species.evolution_chain?.url;

  if (!chainUrl) {
    return null;
  }

  const chain = await fetchJsonFromUrl<PokemonEvolutionResponse>(chainUrl);
  return normalizeEvolutionNode(chain.chain);
}

export async function fetchPokemonTypes(): Promise<PokemonTypeSummary[]> {
  const response = await fetchJson<PokemonTypesResponse>("/api/types");
  return response.types.map((type) => ({
    id: type.id,
    name: type.name,
    color: type.color,
  }));
}