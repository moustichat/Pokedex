import { useEffect, useState } from "react";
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
import { useFavorites } from "@/contexts/favorites-context";
import { useTheme } from "@/contexts/theme-context";
import { fetchPokemonList } from "@/services/pokedex";
import { PokemonSummary } from "@/types/pokemon";

const DEFAULT_LIMIT = 24;

export default function PokédexHomeScreen() {
  const { palette, mode, setMode, resolvedScheme } = useTheme();
  const { favoriteIds } = useFavorites();

  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [pokemons, setPokemons] = useState<PokemonSummary[]>([]);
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
        }
      }
    }

    setLoading(true);
    void loadData();

    return () => {
      mounted = false;
    };
  }, [query, refreshNonce]);

  const toggleTheme = () => {
    if (mode === "system") {
      setMode(resolvedScheme === "dark" ? "light" : "dark");
      return;
    }

    setMode(mode === "dark" ? "light" : "dark");
  };

  return (
    <AppPage>
      <FlatList
        data={pokemons}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={pokemons.length > 1 ? styles.gridRow : undefined}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              setRefreshNonce((current) => current + 1);
            }}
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
                <Text style={[styles.summaryValue, { color: palette.text }]}>{pokemons.length}</Text>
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

            {error ? <EmptyState title="Erreur réseau" description={error} /> : null}
            {loading && pokemons.length === 0 ? <EmptyState title="Chargement du Pokédex" description="Connexion à l’API locale ou PokeAPI en cours..." /> : null}
          </View>
        }
        renderItem={({ item }) => <PokemonCard pokemon={item} />}
        ListEmptyComponent={!loading ? <EmptyState title="Aucun résultat" description="Essayez un autre nom, un autre numéro ou un autre type." /> : null}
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