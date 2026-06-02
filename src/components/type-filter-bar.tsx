import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { TypeChip } from "@/components/type-chip";
import { useTheme } from "@/contexts/theme-context";
import { PokemonTypeSummary } from "@/types/pokemon";

type TypeFilterBarProps = {
  types: PokemonTypeSummary[];
  selectedTypes: string[];
  onToggleType: (type: string) => void;
  onClear: () => void;
};

export function TypeFilterBar({ types, selectedTypes, onToggleType, onClear }: TypeFilterBarProps) {
  const { palette } = useTheme();

  if (types.length === 0) {
    return null;
  }

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.label, { color: palette.muted }]}>Filtrer par type</Text>
          <Text style={[styles.helper, { color: palette.muted }]}>{selectedTypes.length > 0 ? `${selectedTypes.length} type(s) actif(s)` : "Tous les types"}</Text>
        </View>

        {selectedTypes.length > 0 ? (
          <Pressable onPress={onClear} style={({ pressed }) => [styles.clearButton, { borderColor: palette.border, backgroundColor: palette.surfaceAlt, opacity: pressed ? 0.8 : 1 }]}>
            <Text style={[styles.clearButtonText, { color: palette.text }]}>Effacer</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
        {types.map((type) => {
          const isSelected = selectedTypes.includes(type.name);

          return (
            <TypeChip
              key={type.id}
              label={type.name}
              tone={type.name}
              selected={isSelected}
              onPress={() => onToggleType(type.name)}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 14,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  helper: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
  },
  clearButton: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  clearButtonText: {
    fontSize: 12,
    fontWeight: "800",
  },
  chipsRow: {
    gap: 8,
    paddingRight: 4,
  },
});