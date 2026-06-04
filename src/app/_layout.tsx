import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { FavoritesProvider } from "@/contexts/favorites-context";
import { ThemeProvider } from "@/contexts/theme-context";
import { CompareProvider } from "@/contexts/compare-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <FavoritesProvider>
            <CompareProvider>
              <Stack screenOptions={{ headerShown: false }} />
              <StatusBar style="auto" />
            </CompareProvider>
          </FavoritesProvider>
        </ThemeProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
