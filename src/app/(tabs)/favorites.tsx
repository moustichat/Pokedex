import { useEffect, useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

import { AppPage } from "@/components/app-page";
import { EmptyState } from "@/components/empty-state";
import { PokemonCard } from "@/components/pokemon-card";
import { useFavorites } from "@/contexts/favorites-context";
import { useTheme } from "@/contexts/theme-context";
import { fetchPokemonById } from "@/services/pokedex";
import { PokemonSummary } from "@/types/pokemon";

export default function FavoritesScreen() {
  const { palette, resolvedScheme } = useTheme();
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

  const favoriteCount = useMemo(() => pokemons.length, [pokemons]);

  const handleRefresh = () => {
    setRefreshing(true);
    setRefreshNonce((current) => current + 1);
  };

  return (
    <AppPage>
      <View style={styles.headerBlock}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.kicker, { color: palette.accent }]}>Favoris locaux</Text>
          </View>

          <View style={[styles.themePill, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.themePillText, { color: palette.text }]}>{resolvedScheme === "dark" ? "Dark" : "Light"}</Text>
          </View>
        </View>

        <View style={[styles.summaryRow, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: palette.text }]}>{favoriteCount}</Text>
            <Text style={[styles.summaryLabel, { color: palette.muted }]}>favoris</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: palette.text }]}>{hydrated ? "Oui" : "Non"}</Text>
            <Text style={[styles.summaryLabel, { color: palette.muted }]}>stockage prêt</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: palette.text }]}>{favoriteIds.length}</Text>
            <Text style={[styles.summaryLabel, { color: palette.muted }]}>ids sauvegardés</Text>
          </View>
        </View>

        <View style={[styles.descriptionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.title, { color: palette.text }]}>Votre équipe préférée</Text>
          <Text style={[styles.subtitle, { color: palette.muted }]}>Les Pokémon marqués comme favoris restent stockés sur l’appareil avec AsyncStorage.</Text>
        </View>
      </View>

      {hydrated && pokemons.length === 0 ? (
        <EmptyState title="Aucun favori" description="Ajoutez un Pokémon en ouvrant son détail puis en appuyant sur le cœur." />
      ) : null}

      <FlatList
        data={pokemons}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item, index }) => <PokemonCard pokemon={item} index={index} />}
        ListEmptyComponent={loading ? <EmptyState title="Chargement des favoris" description="Synchronisation du stockage local..." /> : null}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={palette.accent}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </AppPage>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    gap: 16,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 6,
  },
  topRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  kicker: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  themePill: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  themePillText: {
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
  descriptionCard: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
    gap: 8,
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