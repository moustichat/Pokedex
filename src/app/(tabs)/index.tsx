import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { AppPage } from "@/components/app-page";
import { EmptyState } from "@/components/empty-state";
import { PokemonCard } from "@/components/pokemon-card";
import { TypeFilterBar } from "@/components/type-filter-bar";
import { useFavorites } from "@/contexts/favorites-context";
import { useCompare } from "@/contexts/compare-context";
import { useTheme } from "@/contexts/theme-context";
import { fetchPokemonList, fetchPokemonTypes } from "@/services/pokedex";
import { PokemonSummary, PokemonTypeSummary } from "@/types/pokemon";
import { useRouter } from "expo-router";

const DEFAULT_LIMIT = 24;

export default function PokédexHomeScreen() {
  const { palette, mode, setMode, resolvedScheme } = useTheme();
  const { favoriteIds } = useFavorites();
  const { selectionMode, startSelection, stopSelection, pokemons: comparedPokemons } = useCompare();
  const router = useRouter();

  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [pokemons, setPokemons] = useState<PokemonSummary[]>([]);
  const [availableTypes, setAvailableTypes] = useState<PokemonTypeSummary[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(queryInput.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [queryInput]);

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      try {
        const pokemonResult = await fetchPokemonList({
          limit: DEFAULT_LIMIT,
          search: query.length > 0 ? query : undefined,
        });

        if (!mounted) {
          return;
        }

        setPokemons(pokemonResult);
        setError(null);
      } catch (loadError) {
        if (!mounted) {
          return;
        }

        setError(loadError instanceof Error ? loadError.message : "Impossible de charger les Pokémon");
      } finally {
        if (mounted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    setLoading(true);
    void loadData();

    return () => {
      mounted = false;
    };
  }, [query, refreshNonce]);

  useEffect(() => {
    let mounted = true;

    async function loadTypes() {
      try {
        const typeResult = await fetchPokemonTypes();
        if (!mounted) {
          return;
        }

        setAvailableTypes(typeResult.filter((type) => type.name !== "unknown" && type.name !== "shadow"));
      } catch {
        if (mounted) {
          setAvailableTypes([]);
        }
      }
    }

    void loadTypes();

    return () => {
      mounted = false;
    };
  }, []);

  const displayedPokemons = useMemo(() => {
    if (selectedTypes.length === 0) {
      return pokemons;
    }

    return pokemons.filter((pokemon) => pokemon.types.some((type) => selectedTypes.includes(type)));
  }, [pokemons, selectedTypes]);

  const toggleTheme = () => {
    if (mode === "system") {
      setMode(resolvedScheme === "dark" ? "light" : "dark");
      return;
    }

    setMode(mode === "dark" ? "light" : "dark");
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setRefreshNonce((current) => current + 1);
  };

  const handleToggleType = (type: string) => {
    setSelectedTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type]
    );
  };

  const handleClearTypes = () => {
    setSelectedTypes([]);
  };

  const handleStartCompare = () => {
    startSelection();
  };

  const handleValidateCompare = () => {
    stopSelection();
    router.push("/compare");
  };

  const handleCancelCompare = () => {
    stopSelection();
  };

  const emptyDescription = selectedTypes.length > 0
    ? "Essayez de retirer un type ou d'en sélectionner un autre."
    : "Essayez un autre nom, un autre numéro ou un autre type.";

  return (
    <AppPage>
      <FlatList
        data={displayedPokemons}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={displayedPokemons.length > 1 ? styles.gridRow : undefined}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={palette.accent}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.kicker, { color: palette.accent }]}>Pokédex</Text>
              </View>

              <Pressable onPress={toggleTheme} style={({ pressed }) => [styles.themeButton, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.8 : 1 }]}>
                <Text style={[styles.themeButtonLabel, { color: palette.text }]}>{resolvedScheme === "dark" ? "Clair" : "Sombre"}</Text>
              </Pressable>
            </View>

            <View style={[styles.summaryRow, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: palette.text }]}>{displayedPokemons.length}</Text>
                <Text style={[styles.summaryLabel, { color: palette.muted }]}>résultats</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: palette.text }]}>{favoriteIds.length}</Text>
                <Text style={[styles.summaryLabel, { color: palette.muted }]}>favoris</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: palette.text }]}>{resolvedScheme === "dark" ? "Dark" : "Light"}</Text>
                <Text style={[styles.summaryLabel, { color: palette.muted }]}>thème</Text>
              </View>
            </View>

            <View style={[styles.compareBanner, { backgroundColor: selectionMode ? "rgba(59,130,246,0.12)" : palette.surface, borderColor: selectionMode ? palette.accent : palette.border }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.compareBannerTitle, { color: palette.text }]}>{selectionMode ? "Mode comparaison activé" : "Comparer des Pokémon"}</Text>
                <Text style={[styles.compareBannerText, { color: palette.muted }]}>
                  {selectionMode
                    ? `${comparedPokemons.length} Pokémon sélectionné${comparedPokemons.length > 1 ? "s" : ""}. Touchez des cartes pour les ajouter.`
                    : "Activez le mode sélection pour ajouter des Pokémon au comparateur."}
                </Text>
              </View>

              {selectionMode ? (
                <View style={styles.compareActions}>
                  <Pressable onPress={handleCancelCompare} style={({ pressed }) => [styles.compareButton, { backgroundColor: palette.surfaceAlt, borderColor: palette.border, opacity: pressed ? 0.85 : 1 }]}>
                    <Text style={[styles.compareButtonText, { color: palette.text }]}>Annuler</Text>
                  </Pressable>
                  <Pressable onPress={handleValidateCompare} style={({ pressed }) => [styles.compareButton, { backgroundColor: palette.accent, borderColor: palette.accent, opacity: pressed ? 0.85 : 1 }]}>
                    <Text style={[styles.compareButtonText, { color: "#FFF" }]}>Valider</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable onPress={handleStartCompare} style={({ pressed }) => [styles.compareButton, { backgroundColor: palette.accent, borderColor: palette.accent, opacity: pressed ? 0.85 : 1 }]}>
                  <Text style={[styles.compareButtonText, { color: "#FFF" }]}>Comparer</Text>
                </Pressable>
              )}
            </View>

            <View style={[styles.searchBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={[styles.sectionLabel, { color: palette.muted }]}>Rechercher un Pokémon</Text>
              <TextInput
                value={queryInput}
                onChangeText={setQueryInput}
                placeholder="Nom ou numéro"
                placeholderTextColor={palette.muted}
                style={[styles.searchInput, { color: palette.text, borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
              />
            </View>

            <TypeFilterBar types={availableTypes} selectedTypes={selectedTypes} onToggleType={handleToggleType} onClear={handleClearTypes} />

            {error ? <EmptyState title="Erreur réseau" description={error} /> : null}
            {loading && pokemons.length === 0 ? <EmptyState title="Chargement du Pokédex" description="Connexion à l’API locale ou PokeAPI en cours..." /> : null}
          </View>
        }
        renderItem={({ item, index }) => <PokemonCard pokemon={item} index={index} />}
        ListEmptyComponent={!loading ? <EmptyState title="Aucun résultat" description={emptyDescription} /> : null}
        showsVerticalScrollIndicator={false}
        bounces
      />
    </AppPage>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    gap: 16,
  },
  headerBlock: {
    gap: 16,
    paddingTop: 8,
  },
  topRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  kicker: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  title: {
    marginTop: 4,
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 34,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
  },
  compareBanner: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 14,
    gap: 12,
  },
  compareBannerTitle: {
    fontSize: 18,
    fontWeight: "900",
  },
  compareBannerText: {
    fontSize: 13,
    lineHeight: 19,
  },
  compareActions: {
    flexDirection: "row",
    gap: 10,
  },
  compareButton: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  compareButtonText: {
    fontWeight: "900",
  },
  themeButton: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  themeButtonLabel: {
    fontWeight: "800",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 22,
    padding: 14,
  },
  summaryItem: {
    alignItems: "center",
    flex: 1,
    gap: 2,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "900",
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  searchBox: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 14,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  searchInput: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  gridRow: {
    gap: 12,
    justifyContent: "space-between",
  },
});