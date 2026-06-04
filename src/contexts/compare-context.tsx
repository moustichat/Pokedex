import React, { createContext, useContext, useState } from "react";
import { PokemonDetail } from "@/types/pokemon";

type CompareContextValue = {
  pokemons: PokemonDetail[];
  selectionMode: boolean;
  addPokemon: (p: PokemonDetail) => void;
  removePokemon: (id: number) => void;
  replacePokemon: (index: number, p: PokemonDetail) => void;
  startSelection: () => void;
  stopSelection: () => void;
  clear: () => void;
};

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [pokemons, setPokemons] = useState<PokemonDetail[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);

  function addPokemon(p: PokemonDetail) {
    setPokemons((prev) => {
      if (prev.find((x) => x.id === p.id)) return prev;
      return prev.concat(p);
    });
  }

  function removePokemon(id: number) {
    setPokemons((prev) => prev.filter((p) => p.id !== id));
  }

  function replacePokemon(index: number, p: PokemonDetail) {
    setPokemons((prev) => {
      const copy = prev.slice();
      copy[index] = p;
      return copy;
    });
  }

  function startSelection() {
    setSelectionMode(true);
  }

  function stopSelection() {
    setSelectionMode(false);
  }

  function clear() {
    setPokemons([]);
  }

  return <CompareContext.Provider value={{ pokemons, selectionMode, addPokemon, removePokemon, replacePokemon, startSelection, stopSelection, clear }}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used within CompareProvider");
  return ctx;
}
