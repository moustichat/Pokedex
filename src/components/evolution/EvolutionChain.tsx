import React from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { PokemonEvolutionNode } from "@/types/pokemon";
import { useTheme } from "@/contexts/theme-context";

function idFromUrl(url: string) {
  const m = url.match(/\/(\d+)\/?$/);
  return m ? Number(m[1]) : null;
}

export function EvolutionChain({ nodes }: { nodes: PokemonEvolutionNode[] }) {
  const router = useRouter();
  const { palette } = useTheme();

  return (
    <View style={styles.row}>
      {nodes.map((node, idx) => {
        const id = idFromUrl(node.url);
        const img = id ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png` : undefined;

        return (
          <Pressable key={node.name + idx} onPress={() => id && router.push(`/pokemon/${id}`)} style={[styles.card, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
            {img ? <Image source={{ uri: img }} style={styles.image} /> : null}
            <Text style={[styles.name, { color: palette.text }]}>{node.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  card: { borderWidth: 1, borderRadius: 12, padding: 8, alignItems: "center", width: 100 },
  image: { width: 72, height: 72 },
  name: { fontWeight: "900", textTransform: "capitalize", marginTop: 6 },
});
