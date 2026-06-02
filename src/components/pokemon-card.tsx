import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, Layout } from "react-native-reanimated";
import { useRouter } from "expo-router";

import { useFavorites } from "@/contexts/favorites-context";
import { useTheme } from "@/contexts/theme-context";
import { PokemonSummary } from "@/types/pokemon";
import { TypeChip } from "@/components/type-chip";

export function PokemonCard({ pokemon, index = 0 }: { pokemon: PokemonSummary; index?: number }) {
  const { palette } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const router = useRouter();
  const favorite = isFavorite(pokemon.id);

  return (
    <Animated.View entering={FadeInDown.delay(index * 35).duration(280)} layout={Layout.springify()} style={styles.cardWrapper}>
      <Pressable
        onPress={() => router.push({ pathname: "/pokemon/[id]", params: { id: String(pokemon.id) } } as never)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.card, { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.88 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] }]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.identifier, { color: palette.muted }]}>#{String(pokemon.id).padStart(3, "0")}</Text>
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              toggleFavorite(pokemon.id);
            }}
            style={[styles.favoriteChip, { backgroundColor: favorite ? palette.accent : palette.surfaceAlt }]}
          >
            <Text style={[styles.favoriteText, { color: favorite ? "#FFF" : palette.text }]}>{favorite ? "♥" : "♡"}</Text>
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
  favoriteChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  favoriteText: {
    fontSize: 14,
    fontWeight: "900",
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