import { useMemo } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

import { AppPage } from "@/components/app-page";
import { useCompare } from "@/contexts/compare-context";
import { useTheme } from "@/contexts/theme-context";

const BAR_COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b"];

export default function CompareScreen() {
  const { pokemons, removePokemon } = useCompare();
  const { palette } = useTheme();

  const statsKeys = useMemo(() => {
    return Array.from(new Set(pokemons.flatMap((pokemon) => pokemon.stats.map((stat) => stat.name))));
  }, [pokemons]);

  return (
    <AppPage>
      <Stack.Screen options={{ title: "Comparateur", animation: "none" }} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.title, { color: palette.text }]}>Comparateur</Text>
        </View>

        {pokemons.length === 0 ? (
          <Text style={[styles.empty, { color: palette.muted }]}>Ajoutez des Pokémon depuis leur fiche pour les comparer.</Text>
        ) : (
          <View style={{ gap: 10 }}>
            <View style={[styles.topStrip, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={[styles.sectionLabel, { color: palette.muted }]}>Pokémon comparés</Text>
              <View style={styles.topStripList}>
                {pokemons.map((pokemon, index) => (
                  <View key={pokemon.id} style={[styles.topCard, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
                    <Pressable
                      onPress={() => removePokemon(pokemon.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Retirer ${pokemon.name}`}
                      style={({ pressed }) => [styles.closeButton, { backgroundColor: palette.surface, opacity: pressed ? 0.8 : 1 }]}
                    >
                      <Ionicons name="close" size={16} color={palette.muted} />
                    </Pressable>
                    <Image source={{ uri: pokemon.sprites.frontDefault ?? undefined }} style={styles.topImage} />
                    <View style={[styles.colorPill, { backgroundColor: BAR_COLORS[index % BAR_COLORS.length] }]} />
                    <Text style={[styles.pokemonName, { color: palette.text }]} numberOfLines={1}>
                      {pokemon.name}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={[styles.table, { backgroundColor: palette.surface, borderColor: palette.border }]}> 

            {statsKeys.map((stat) => {
              const values = pokemons.map((pokemon) => pokemon.stats.find((entry) => entry.name === stat)?.value ?? 0);
              const maxValue = Math.max(...values, 1);

              return (
                <View key={stat} style={[styles.statRow, { borderBottomColor: palette.border }]}>
                  <View style={[styles.labelCell, styles.statLabelCell, { borderRightColor: palette.border }]}>
                    <Text style={[styles.statLabel, { color: palette.text }]}>{stat}</Text>
                  </View>

                  <View style={styles.stackCell}>
                    {values.map((value, index) => {
                      const width = Math.max(12, Math.round((value / maxValue) * 100));

                      return (
                        <View key={`${stat}-${index}`} style={styles.stackRow}>
                          <View style={[styles.barTrack, { backgroundColor: palette.surfaceAlt }]}>
                            <View style={[styles.barFill, { width: `${width}%`, backgroundColor: BAR_COLORS[index % BAR_COLORS.length] }]} />
                          </View>
                          <Text style={[styles.statValue, { color: palette.text }]}>{value}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              );
            })}
            </View>
          </View>
        )}
      </ScrollView>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    gap: 12,
  },
  hero: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "700",
  },
  empty: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 14,
  },
  table: {
    borderWidth: 1,
    borderRadius: 18,
    overflow: "hidden",
  },
  topStrip: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    gap: 8,
  },
  topStripList: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  topCard: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    position: "relative",
  },
  topImage: {
    width: 42,
    height: 42,
  },
  colorPill: {
    width: 18,
    height: 4,
    borderRadius: 999,
  },
  statRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  labelCell: {
    width: 96,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRightWidth: 1,
    justifyContent: "center",
  },
  statLabelCell: {
    backgroundColor: "transparent",
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  closeButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  pokemonName: {
    fontSize: 13,
    fontWeight: "900",
    textTransform: "capitalize",
    textAlign: "center",
    flex: 1,
  },
  stackCell: {
    flex: 1,
    borderLeftWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 5,
    gap: 2,
  },
  stackRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  barTrack: {
    height: 6,
    borderRadius: 999,
    overflow: "hidden",
    flex: 1,
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
  },
  statValue: {
    width: 28,
    fontSize: 11,
    fontWeight: "800",
    textAlign: "right",
  },
});
