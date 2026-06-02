import { Pressable, StyleSheet, Text } from "react-native";

import { useTheme } from "@/contexts/theme-context";

export function TypeChip({
  label,
  selected,
  onPress,
  tone,
}: {
  label: string;
  selected: boolean;
  onPress?: () => void;
  tone?: string;
}) {
  const { palette } = useTheme();
  const backgroundColor = tone && selected ? toneToColor(tone, palette) : selected ? palette.accent : palette.surfaceAlt;
  const textColor = selected ? "#FFF" : palette.text;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={onPress ? { selected } : undefined}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor,
          borderColor: selected ? backgroundColor : palette.border,
          opacity: pressed && onPress ? 0.88 : 1,
          transform: [{ scale: pressed && onPress ? 0.98 : 1 }],
        },
      ]}
    >
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

function toneToColor(tone: string, palette: ReturnType<typeof useTheme>["palette"]) {
  const value = tone.toLowerCase();

  const map: Record<string, string> = {
    normal: "#A8A77A",
    fire: "#EE8130",
    water: "#6390F0",
    electric: "#F7D02C",
    grass: "#7AC74C",
    ice: "#96D9D6",
    fighting: "#C22E28",
    poison: "#A33EA1",
    ground: "#E2BF65",
    flying: "#A98FF3",
    psychic: "#F95587",
    bug: "#A6B91A",
    rock: "#B6A136",
    ghost: "#735797",
    dragon: "#6F35FC",
    dark: "#705746",
    steel: "#B7B7CE",
    fairy: "#D685AD",
  };

  return map[value] ?? palette.accent;
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  text: {
    fontSize: 12,
    fontWeight: "900",
    textTransform: "capitalize",
  },
});