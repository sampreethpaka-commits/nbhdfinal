import { useAuthStore } from "./AuthStore";
import { useVisitorStore } from "./VisitorStore";
import { useResidentStore } from "./ResidentStore";
import { useSecurityStore } from "./SecurityStore";
import { supabase } from "@/lib/db/supabase";
import { getCachedData } from "@/repositories/cache/offline.cache";

// Unified refresh function to synchronize all Zustand stores with offline cache changes
export function refreshAllStores() {
  useVisitorStore.getState().refreshVisitors();
  useResidentStore.getState().refreshResidentData();
  useSecurityStore.getState().refreshSecurityData();
}

// Reactively bind Supabase Database triggers via Realtime Channels
if (typeof window !== "undefined") {
  supabase
    .channel("public-changes")
    .on("postgres_changes", { event: "*", schema: "public" }, (payload) => {
      console.log("[SupabaseRealtime] Database mutated, reloading state...", payload);
      refreshAllStores();
    })
    .subscribe();
}

// Re-export hooks
export { useAuthStore, useVisitorStore, useResidentStore, useSecurityStore };

// Re-export types from types module for convenience
export * from "@/types";
