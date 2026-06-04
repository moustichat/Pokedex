import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, Layout } from "react-native-reanimated";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useFavorites } from "@/contexts/favorites-context";
import { useCompare } from "@/contexts/compare-context";
import { useTheme } from "@/contexts/theme-context";
import { fetchPokemonById } from "@/services/pokedex";
import { PokemonSummary } from "@/types/pokemon";
import { TypeChip } from "@/components/type-chip";

export function PokemonCard({ pokemon, index = 0 }: { pokemon: PokemonSummary; index?: number }) {
  const { palette } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { selectionMode, addPokemon, pokemons } = useCompare();
  const router = useRouter();
  const favorite = isFavorite(pokemon.id);
  const compared = pokemons.some((item) => item.id === pokemon.id);

  const handlePress = async () => {
    if (selectionMode) {
      try {
        const detail = await fetchPokemonById(pokemon.id);
        addPokemon(detail);
      } catch {
        // ignore
      }
      return;
    }

    router.push({ pathname: "/pokemon/[id]", params: { id: String(pokemon.id) } } as never);
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 35).duration(280)} layout={Layout.springify()} style={styles.cardWrapper}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: selectionMode ? "rgba(59,130,246,0.08)" : palette.surface,
            borderColor: compared ? "#22c55e" : selectionMode ? palette.accent : palette.border,
            opacity: pressed ? 0.88 : 1,
            transform: [{ scale: pressed ? 0.985 : 1 }],
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.identifier, { color: palette.muted }]}>#{String(pokemon.id).padStart(3, "0")}</Text>
          {selectionMode ? <Text style={[styles.compareTag, { color: compared ? "#22c55e" : palette.accent }]}>{compared ? "Comparé" : "À comparer"}</Text> : null}
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              toggleFavorite(pokemon.id);
            }}
            accessibilityRole="button"
            accessibilityLabel={favorite ? `Retirer ${pokemon.name} des favoris` : `Ajouter ${pokemon.name} aux favoris`}
            style={({ pressed }) => [
              styles.favoriteChip,
              {
                backgroundColor: favorite ? "rgba(239, 68, 68, 0.12)" : palette.surfaceAlt,
                borderColor: favorite ? "#ef4444" : palette.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons name={favorite ? "heart" : "heart-outline"} size={16} color={favorite ? "#ef4444" : palette.muted} />
          </Pressable>
        </View>

        <Text style={[styles.name, { color: palette.text }]}>{pokemon.name}</Text>

        <View style={styles.typeRow}>
          {pokemon.types.slice(0, 2).map((type) => (
            <TypeChip key={type} label={type} selected tone={type} />
          ))}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
  },
  card: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 14,
    gap: 12,
    minHeight: 128,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  identifier: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  compareTag: {
    marginLeft: "auto",
    marginRight: 8,
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  favoriteChip: {
    borderRadius: 999,
    borderWidth: 1,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 20,
    fontWeight: "900",
    textTransform: "capitalize",
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
});