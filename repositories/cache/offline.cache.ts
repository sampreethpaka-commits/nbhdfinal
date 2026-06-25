import AsyncStorage from "@react-native-async-storage/async-storage";
import { SEED } from "@/lib/seed";
import { supabase } from "@/lib/db/supabase";

export interface SyncAction {
  id: string;
  action: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: any;
  timestamp: string;
}

const CACHE_KEYS = {
  visitors: "nbhd_cache_visitors",
  deliveries: "nbhd_cache_deliveries",
  complaints: "nbhd_cache_complaints",
  invoices: "nbhd_cache_invoices",
  notices: "nbhd_cache_notices",
  bookings: "nbhd_cache_bookings",
  posts: "nbhd_cache_posts",
  marketplace: "nbhd_cache_marketplace",
  lostFound: "nbhd_cache_lostfound",
  supportMessages: "nbhd_cache_support",
  vehicles: "nbhd_cache_vehicles",
  notifications: "nbhd_cache_notifications",
  activity: "nbhd_cache_activity",
  audit: "nbhd_cache_audit",
  events: "nbhd_cache_events",
  helpArticles: "nbhd_cache_helparticles",
  syncQueue: "nbhd_cache_sync_queue",
};

// Synchronous In-Memory Cache Store
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const cacheStore: Record<string, any[]> = {};

// Asynchronous Initialization: called at app startup
export async function initOfflineCache(): Promise<void> {
  for (const [key, cacheKey] of Object.entries(CACHE_KEYS)) {
    try {
      const val = await AsyncStorage.getItem(cacheKey);
      if (val !== null) {
        cacheStore[key] = JSON.parse(val);
      } else {
        // Fallback to seed data
        const seedData = (SEED as Record<string, unknown>)[key];
        if (seedData) {
          cacheStore[key] = seedData as any[];
          await AsyncStorage.setItem(cacheKey, JSON.stringify(seedData));
        } else {
          cacheStore[key] = [];
          await AsyncStorage.setItem(cacheKey, JSON.stringify([]));
        }
      }
    } catch (err) {
      console.error(`[OfflineCache] Error initializing cache for ${key}:`, err);
      cacheStore[key] = [];
    }
  }

  // Auto trigger sync offline actions
  syncOfflineMutations().catch((err) => {
    console.error("[OfflineCache] Auto-sync failed:", err);
  });
}

// Synchronous Cache Accessors
export function getCachedData<T>(key: keyof typeof CACHE_KEYS): T[] {
  return (cacheStore[key] as T[]) || [];
}

export function setCachedData<T>(key: keyof typeof CACHE_KEYS, data: T[]) {
  cacheStore[key] = data;
  const cacheKey = CACHE_KEYS[key];
  // Fire-and-forget async write to disk
  AsyncStorage.setItem(cacheKey, JSON.stringify(data)).catch((err) => {
    console.error(`[OfflineCache] Async write error for ${key}:`, err);
  });
}

// Enqueue Mutation Action
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function enqueueSyncAction(action: string, payload: any) {
  const queue: SyncAction[] = getCachedData<SyncAction>("syncQueue");
  const newAction: SyncAction = {
    id: Math.random().toString(36).slice(2, 10),
    action,
    payload,
    timestamp: new Date().toISOString(),
  };
  const updatedQueue = [...queue, newAction];
  setCachedData("syncQueue", updatedQueue);

  // Trigger sync in background
  syncOfflineMutations().catch((err) => {
    console.error("[OfflineCache] Background sync failed:", err);
  });
}

// Flush mutations to Supabase when network is active
export async function syncOfflineMutations() {
  const queue = getCachedData<SyncAction>("syncQueue");
  if (queue.length === 0) return;

  console.log(`[OfflineSync] Processing ${queue.length} queued mutations...`);
  const failedActions: SyncAction[] = [];

  for (const item of queue) {
    try {
      const success = await executeSyncAction(item);
      if (!success) {
        failedActions.push(item);
      }
    } catch (err) {
      console.error(`[OfflineSync] Sync failed for action ${item.action}:`, err);
      failedActions.push(item); // Retry on next cycle
    }
  }

  // Update sync queue with failed/remaining items
  setCachedData("syncQueue", failedActions);
}

async function executeSyncAction(item: SyncAction): Promise<boolean> {
  const { action, payload } = item;

  try {
    // Verify connection by doing a fast select
    const { error: pingError } = await supabase.from("societies").select("id").limit(1);
    if (pingError) {
      console.log("[OfflineSync] Society ping returned error:", pingError.message);
      // If network request failed to fetch, return false to abort and keep in queue
      if (pingError.message.includes("fetch") || pingError.message.includes("network")) {
        return false;
      }
    }
  } catch (err) {
    console.log("[OfflineSync] Connection check caught error, likely offline:", err);
    return false; // Connection issue, abort and leave in queue
  }

  switch (action) {
    case "visitor.add": {
      const { error } = await supabase.from("visitors").insert({
        id: payload.id,
        name: payload.name,
        phone: payload.phone,
        purpose: payload.purpose,
        vehicle_plate: payload.vehicle || null,
        apartment_id: "a0000000-0000-0000-0000-000000000001", // Maps to seeded flat A-1003
        host_profile_id: "d0000000-0000-0000-0000-000000000001", // Aarav's profile UUID
        arrival_time: payload.arrival,
        status: payload.status || "pending",
        created_at: payload.createdAt,
      });
      return !error;
    }
    case "visitor.status": {
      const { error } = await supabase
        .from("visitors")
        .update({ status: payload.status })
        .eq("id", payload.id);
      return !error;
    }
    case "delivery.add": {
      const { error } = await supabase.from("deliveries").insert({
        id: payload.id,
        courier: payload.courier,
        parcel_description: payload.parcel,
        apartment_id: "a0000000-0000-0000-0000-000000000001",
        recipient_name: payload.recipient,
        status: "incoming",
      });
      return !error;
    }
    case "delivery.collect": {
      const { error } = await supabase
        .from("deliveries")
        .update({ status: "collected", collected_at: new Date().toISOString() })
        .eq("id", payload.id);
      return !error;
    }
    case "complaint.add": {
      const { error } = await supabase.from("complaints").insert({
        id: payload.id,
        title: payload.title,
        description: payload.description,
        priority: payload.priority,
        status: "open",
        apartment_id: "a0000000-0000-0000-0000-000000000001",
        profile_id: "d0000000-0000-0000-0000-000000000001",
      });
      return !error;
    }
    case "invoice.pay": {
      const { error } = await supabase
        .from("invoices")
        .update({ status: "paid" })
        .eq("id", payload.id);
      return !error;
    }
    case "post.add": {
      const { error } = await supabase.from("community_posts").insert({
        id: payload.id,
        profile_id: "d0000000-0000-0000-0000-000000000001",
        body: payload.body,
        tag: payload.tag,
      });
      return !error;
    }
    case "marketplace.add": {
      const { error } = await supabase.from("marketplace_items").insert({
        id: payload.id,
        title: payload.title,
        price: payload.price,
        description: payload.description,
        seller_name: payload.seller,
        apartment_number: payload.flat,
        image_url: payload.image,
        status: "available",
      });
      return !error;
    }
    case "marketplace.buy": {
      const { error } = await supabase
        .from("marketplace_items")
        .update({ status: "sold" })
        .eq("id", payload.id);
      return !error;
    }
    default:
      console.warn(`[OfflineSync] Unknown queued action: ${action}`);
      return true; // Ignore unknown actions
  }
}
