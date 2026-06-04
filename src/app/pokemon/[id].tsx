import { useEffect, useMemo, useState } from "react";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import Ionicons from "@expo/vector-icons/Ionicons";

import { AppPage } from "@/components/app-page";
import { EmptyState } from "@/components/empty-state";
import { StatBar } from "@/components/stat-bar";
import { TypeChip } from "@/components/type-chip";
import { EvolutionChain } from "@/components/evolution/EvolutionChain";
import { useFavorites } from "@/contexts/favorites-context";
import { useCompare } from "@/contexts/compare-context";
import { useTheme } from "@/contexts/theme-context";
import { fetchPokemonById, fetchPokemonEvolutionChain } from "@/services/pokedex";
import { PokemonDetail, PokemonEvolutionNode } from "@/types/pokemon";

function flattenEvolutionChain(node: PokemonEvolutionNode | null): PokemonEvolutionNode[] {
  if (!node) {
    return [];
  }

  const branch = [node];
  node.evolvesTo.forEach((child) => {
    branch.push(...flattenEvolutionChain(child));
  });
  return branch;
}

export default function PokemonDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Number(Array.isArray(params.id) ? params.id[0] : params.id);
  const { palette } = useTheme();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addPokemon, pokemons } = useCompare();
  const router = useRouter();

  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const [evolutionChain, setEvolutionChain] = useState<PokemonEvolutionNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function addToCompare(p: PokemonDetail) {
    try {
      addPokemon(p);
      router.push('/compare');
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    let mounted = true;

    async function loadPokemon() {
      if (!Number.isFinite(id)) {
        setError("Identifiant de Pokémon invalide");
        setLoading(false);
        return;
      }

      try {
        const pokemonResult = await fetchPokemonById(id);
        let evolutionResult: PokemonEvolutionNode | null = null;

        try {
          evolutionResult = await fetchPokemonEvolutionChain(id);
        } catch {
          evolutionResult = null;
        }

        if (!mounted) {
          return;
        }

        setPokemon(pokemonResult);
        setEvolutionChain(evolutionResult);
        setError(null);
      } catch (loadError) {
        if (!mounted) {
          return;
        }

        setError(loadError instanceof Error ? loadError.message : "Impossible de charger le détail du Pokémon");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    setLoading(true);
    void loadPokemon();

    return () => {
      mounted = false;
    };
  }, [id]);

  const evolutionLine = useMemo(() => flattenEvolutionChain(evolutionChain), [evolutionChain]);
  const isCompared = useMemo(() => {
    if (!pokemon) {
      return false;
    }

    return pokemons.some((item) => item.id === pokemon.id);
  }, [pokemons, pokemon]);

  return (
    <AppPage>
      <Stack.Screen options={{ title: pokemon ? pokemon.name : "Pokémon", animation: "none" }} />

      {loading ? <EmptyState title="Chargement du détail" description="Récupération des données et de la chaîne d’évolution..." /> : null}

      {error ? <EmptyState title="Impossible d’ouvrir ce Pokémon" description={error} /> : null}

      {pokemon ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.duration(260)} style={[styles.hero, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.heroTopRow}>
              <Pressable onPress={() => router.back()} style={[styles.backButton, { borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}>
                <Text style={[styles.backButtonText, { color: palette.text }]}>Retour</Text>
              </Pressable>

              <Pressable
                onPress={() => toggleFavorite(pokemon.id)}
                accessibilityRole="button"
                accessibilityLabel={isFavorite(pokemon.id) ? `Retirer ${pokemon.name} des favoris` : `Ajouter ${pokemon.name} aux favoris`}
                style={({ pressed }) => [
                  styles.favoriteButton,
                  {
                    backgroundColor: isFavorite(pokemon.id) ? "rgba(239, 68, 68, 0.12)" : palette.surfaceAlt,
                    borderColor: isFavorite(pokemon.id) ? "#ef4444" : palette.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Ionicons name={isFavorite(pokemon.id) ? "heart" : "heart-outline"} size={17} color={isFavorite(pokemon.id) ? "#ef4444" : palette.muted} />
              </Pressable>
              <Pressable
                onPress={() => addToCompare(pokemon)}
                accessibilityRole="button"
                accessibilityLabel={isCompared ? `${pokemon.name} déjà comparé` : `Comparer ${pokemon.name}`}
                disabled={isCompared}
                style={({ pressed }) => [
                  styles.compareButton,
                  {
                    backgroundColor: isCompared ? "rgba(34,197,94,0.12)" : palette.surfaceAlt,
                    borderColor: isCompared ? "#22c55e" : palette.border,
                    opacity: pressed || isCompared ? 0.9 : 1,
                  },
                ]}
              >
                <Text style={[styles.compareButtonText, { color: isCompared ? "#22c55e" : palette.text }]}>{isCompared ? "Comparé" : "Comparer"}</Text>
              </Pressable>
            </View>

            <Text style={[styles.identifier, { color: palette.muted }]}>#{String(pokemon.id).padStart(3, "0")}</Text>
            <Text style={[styles.name, { color: palette.text }]}>{pokemon.name}</Text>

            <View style={styles.typeRow}>
              {pokemon.types.map((type) => (
                <TypeChip key={type} label={type} selected tone={type} />
              ))}
            </View>

            {pokemon.sprites.frontDefault ? (
              <Image source={{ uri: pokemon.sprites.frontDefault }} style={styles.sprite} contentFit="contain" cachePolicy="memory-disk" />
            ) : null}

            <View style={styles.metricsRow}>
              <Metric label="Taille" value={`${pokemon.height / 10} m`} />
              <Metric label="Poids" value={`${pokemon.weight / 10} kg`} />
              <Metric label="Expérience" value={pokemon.baseExperience?.toString() ?? "-"} />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(60).duration(260)} style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>Capacités</Text>
            <View style={styles.chipWrap}>
              {pokemon.abilities.map((ability) => (
                <View key={ability} style={[styles.pill, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
                  <Text style={[styles.pillText, { color: palette.text }]}>{ability}</Text>
                </View>
              ))}
            </View>
            <Pressable onPress={() => router.push(`/pokemon/${pokemon.id}/moves`)} style={[styles.movesButton, { borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}> 
              <Text style={[styles.movesButtonText, { color: palette.text }]}>Voir attaques</Text>
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(120).duration(260)} style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>Statistiques</Text>
            <View style={styles.statsList}>
              {pokemon.stats.map((stat) => (
                <StatBar key={stat.name} label={stat.name} value={stat.value} />
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(180).duration(260)} style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>Chaîne d’évolution</Text>
            {evolutionLine.length > 0 ? (
              <View>
                <EvolutionChain nodes={evolutionLine} />
              </View>
            ) : (
              <Text style={[styles.helperText, { color: palette.muted }]}>Aucune donnée d’évolution disponible pour ce Pokémon.</Text>
            )}
          </Animated.View>
        </ScrollView>
      ) : null}
    </AppPage>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  const { palette } = useTheme();

  return (
    <View style={[styles.metricCard, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
      <Text style={[styles.metricLabel, { color: palette.muted }]}>{label}</Text>
      <Text style={[styles.metricValue, { color: palette.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    gap: 14,
  },
  hero: {
    borderWidth: 1,
    borderRadius: 28,
    padding: 16,
    gap: 12,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  backButton: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  backButtonText: {
    fontWeight: "800",
  },
  favoriteButton: {
    borderWidth: 1,
    borderRadius: 14,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  identifier: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  name: {
    fontSize: 32,
    fontWeight: "900",
    textTransform: "capitalize",
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sprite: {
    width: "100%",
    height: 220,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 8,
  },
  metricCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    gap: 2,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "900",
  },
  sectionCard: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  pillText: {
    fontWeight: "800",
    textTransform: "capitalize",
  },
  statsList: {
    gap: 10,
  },
  evolutionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  evolutionCard: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  evolutionName: {
    fontWeight: "900",
    textTransform: "capitalize",
  },
  compareButton: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  compareButtonText: {
    fontWeight: "900",
  },
  movesButton: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 10,
    alignSelf: "flex-start",
  },
  movesButtonText: { fontWeight: "900" },
  helperText: {
    fontSize: 14,
    lineHeight: 21,
  },
});