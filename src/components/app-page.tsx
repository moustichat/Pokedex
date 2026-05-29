import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/contexts/theme-context";

export function AppPage({ children }: { children: ReactNode }) {
  const { palette } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      <View style={[styles.glowA, { backgroundColor: palette.accentSoft }]} />
      <View style={[styles.glowB, { backgroundColor: palette.surfaceAlt }]} />
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  glowA: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 999,
    top: -120,
    right: -100,
    opacity: 0.22,
  },
  glowB: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 999,
    bottom: 70,
    left: -80,
    opacity: 0.32,
  },
  safe: {
    flex: 1,
  },
});