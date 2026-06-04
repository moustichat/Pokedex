export type MoveSummary = {
  name: string;
  url: string;
  learnMethod: string;
  levelLearnedAt?: number;
};

export async function fetchPokemonMovesRaw(id: number): Promise<MoveSummary[]> {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!res.ok) throw new Error("Impossible de récupérer les attaques");
  const data = await res.json();
  const moves: MoveSummary[] = (data.moves ?? []).map((m: any) => {
    const detail = Array.isArray(m.version_group_details) && m.version_group_details.length > 0 ? m.version_group_details[0] : null;
    return {
      name: m.move.name,
      url: m.move.url,
      learnMethod: detail?.move_learn_method?.name ?? "unknown",
      levelLearnedAt: detail?.level_learned_at ?? undefined,
    };
  });
  return moves;
}

export async function fetchMoveDetail(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Impossible de récupérer le détail de l'attaque");
  return res.json();
}
