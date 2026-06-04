import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, SectionList, Pressable } from "react-native";
import { fetchPokemonMovesRaw, fetchMoveDetail } from "@/services/moveService";
import { useTheme } from "@/contexts/theme-context";

export function MoveList({ pokemonId }: { pokemonId: number }) {
  const [sections, setSections] = useState<{ title: string; data: any[] }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { palette } = useTheme();

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const moves = await fetchPokemonMovesRaw(pokemonId);
        const groups = moves.reduce<Record<string, any[]>>((acc, mv) => {
          const key = mv.learnMethod ?? "other";
          acc[key] = acc[key] ?? [];
          acc[key].push(mv);
          return acc;
        }, {});

        const secs = Object.keys(groups).map((k) => ({ title: k, data: groups[k] }));
        if (mounted) setSections(secs);
      } catch (err) {
        if (mounted) {
          setSections([]);
          setError(err instanceof Error ? err.message : "Impossible de charger les attaques");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [pokemonId]);

  async function openMove(item: any) {
    try {
      const detail = await fetchMoveDetail(item.url);
      // simple alert-like display
      alert(`${detail.name} — Type: ${detail.type.name}\nPower: ${detail.power ?? '-'} — Accuracy: ${detail.accuracy ?? '-'}\nPP: ${detail.pp}`);
    } catch (err) {
      // ignore
    }
  }

  if (loading) return <Text style={{ color: palette.muted }}>Chargement des attaques…</Text>;

  return (
    <SectionList
      style={styles.list}
      sections={sections}
      keyExtractor={(item) => item.name}
      contentContainerStyle={styles.listContent}
      renderSectionHeader={({ section: { title } }) => (
        <View style={[styles.header, { borderColor: palette.border, backgroundColor: palette.surface }]}>
          <Text style={[styles.headerText, { color: palette.text }]}>{title}</Text>
        </View>
      )}
      renderItem={({ item }) => (
        <Pressable onPress={() => openMove(item)} style={[styles.row, { borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}>
          <Text style={[styles.name, { color: palette.text }]}>{item.name.replace(/-/g, " ")}</Text>
          <Text style={[styles.meta, { color: palette.muted }]}>{item.learnMethod}{item.levelLearnedAt ? ` • ${item.levelLearnedAt}` : ""}</Text>
        </Pressable>
      )}
      ListEmptyComponent={
        <View style={[styles.emptyBox, { borderColor: palette.border, backgroundColor: palette.surface }]}>
          <Text style={[styles.emptyTitle, { color: palette.text }]}>{error ? "Impossible de charger les attaques" : "Aucune attaque trouvée"}</Text>
          <Text style={[styles.emptyText, { color: palette.muted }]}>
            {error ?? "Le Pokémon sélectionné ne renvoie pas de liste d’attaques exploitable."}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 16,
  },
  header: { padding: 8, borderWidth: 1, borderRadius: 12, marginTop: 4, marginBottom: 4 },
  headerText: { fontWeight: "900", textTransform: "capitalize" },
  row: { paddingVertical: 10, paddingHorizontal: 12, borderWidth: 1, borderRadius: 12, marginVertical: 3 },
  name: { fontWeight: "900", textTransform: "capitalize" },
  meta: { marginTop: 4, fontSize: 12 },
  emptyBox: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 6, marginTop: 8 },
  emptyTitle: { fontSize: 15, fontWeight: "900" },
  emptyText: { fontSize: 13, lineHeight: 18 },
});
