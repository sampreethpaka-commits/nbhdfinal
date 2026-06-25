import { useEffect, useState } from "react";
import { Slot } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { initOfflineCache } from "@/repositories/cache/offline.cache";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

const queryClient = new QueryClient();

export default function RootLayout() {
  const [isCacheReady, setIsCacheReady] = useState(false);

  useEffect(() => {
    initOfflineCache()
      .then(() => {
        setIsCacheReady(true);
      })
      .catch((err) => {
        console.error("Failed to initialize offline cache:", err);
        setIsCacheReady(true); // fallback to render
      });
  }, []);

  if (!isCacheReady) {
    return null; // Hold layout rendering until AsyncStorage is loaded
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <Slot />
        </SafeAreaProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
