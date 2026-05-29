import { useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

import { AppPage } from "@/components/app-page";
import { EmptyState } from "@/components/empty-state";
import { PokemonCard } from "@/components/pokemon-card";
import { useFavorites } from "@/contexts/favorites-context";
import { useTheme } from "@/contexts/theme-context";
import { fetchPokemonById } from "@/services/pokedex";
import { PokemonSummary } from "@/types/pokemon";

export default function FavoritesScreen() {
  const { palette } = useTheme();
  const { favoriteIds, hydrated } = useFavorites();
  const [pokemons, setPokemons] = useState<PokemonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);

  useEffect(() => {
    let mounted = true;

    async function loadFavorites() {
      if (!hydrated) {
        return;
      }

      setLoading(true);

      const results = await Promise.all(
        favoriteIds.map(async (id) => {
          try {
            return await fetchPokemonById(id);
          } catch {
            return null;
          }
        })
      );

      if (!mounted) {
        return;
      }

      setPokemons(
        results
          .filter((item): item is NonNullable<typeof item> => item !== null)
          .map((item) => ({
            id: item.id,
            name: item.name,
            types: item.types,
          }))
      );
      setLoading(false);
      setRefreshing(false);
    }

    void loadFavorites();

    return () => {
      mounted = false;
    };
  }, [favoriteIds, hydrated, refreshNonce]);

  return (
    <AppPage>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: palette.accent }]}>Favoris locaux</Text>
        <Text style={[styles.title, { color: palette.text }]}>Votre équipe préférée</Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>Les Pokémon marqués comme favoris restent stockés sur l’appareil avec AsyncStorage.</Text>
      </View>

      {hydrated && pokemons.length === 0 ? (
        <EmptyState title="Aucun favori" description="Ajoutez un Pokémon en ouvrant son détail puis en appuyant sur le cœur." />
      ) : null}

      <FlatList
        data={pokemons}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <PokemonCard pokemon={item} />}
        ListEmptyComponent={loading ? <EmptyState title="Chargement des favoris" description="Synchronisation du stockage local..." /> : null}
        contentContainerStyle={styles.list}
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
        showsVerticalScrollIndicator={false}
      />
    </AppPage>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 8,
  },
  kicker: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  list: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    gap: 12,
  },
});