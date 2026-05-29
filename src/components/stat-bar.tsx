import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/contexts/theme-context";

export function StatBar({ label, value }: { label: string; value: number }) {
  const { palette } = useTheme();
  const width = Math.min(100, Math.max(12, Math.round((value / 200) * 100)));

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      <View style={[styles.track, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
        <View style={[styles.fill, { width: `${width}%`, backgroundColor: palette.accent }]} />
      </View>
      <Text style={[styles.value, { color: palette.muted }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  label: {
    width: 88,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  track: {
    flex: 1,
    height: 10,
    borderRadius: 999,
    borderWidth: 1,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
  value: {
    width: 30,
    textAlign: "right",
    fontSize: 12,
    fontWeight: "800",
  },
});