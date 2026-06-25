import { create } from "zustand";
import { ActivityEntry, AuditEntry, AppNotification, Role } from "@/types";
import { getCachedData, setCachedData } from "@/repositories/cache/offline.cache";
import { supabase } from "@/lib/db/supabase";

interface SecurityState {
  emergency: { active: boolean; kind?: string; at?: string };
  activity: ActivityEntry[];
  audit: AuditEntry[];

  triggerEmergency: (kind: string) => void;
  clearEmergency: () => void;
  pushActivity: (a: Omit<ActivityEntry, "id" | "at">) => void;
  pushAudit: (a: Omit<AuditEntry, "id" | "at">) => void;
  refreshSecurityData: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();

// Import refreshAllStores lazily to avoid circular dependency
let refreshAll: (() => void) | null = null;
const getRefreshAll = () => {
  if (!refreshAll) {
    try {
      const { refreshAllStores } = require("./store");
      refreshAll = refreshAllStores;
    } catch {
      refreshAll = () => {};
    }
  }
  return refreshAll;
};

export const useSecurityStore = create<SecurityState>((set) => ({
  emergency: { active: false },
  activity: [],
  audit: [],

  refreshSecurityData: () => {
    set({
      activity: getCachedData("activity"),
      audit: getCachedData("audit"),
    });
  },

  triggerEmergency: (kind) => {
    set({ emergency: { active: true, kind, at: now() } });

    // Enqueue system notification in cache
    const notifications = getCachedData<AppNotification>("notifications");
    const notif: AppNotification = {
      id: uid(),
      role: "all",
      kind: "emergency",
      title: `Emergency: ${kind}`,
      body: "Broadcast active. Please remain alert.",
      at: now(),
      read: false,
    };
    setCachedData("notifications", [notif, ...notifications]);

    // Enqueue activity log
    const activities = getCachedData<ActivityEntry>("activity");
    const act = { id: uid(), at: now(), role: "security" as Role, message: `Triggered ${kind} alert` };
    setCachedData("activity", [act, ...activities]);

    // Enqueue audit log
    const audits = getCachedData<AuditEntry>("audit");
    const auditEntry = {
      id: uid(),
      at: now(),
      actor: "Ramesh Yadav",
      role: "security" as Role,
      action: "emergency.trigger",
      target: kind,
      result: "ok" as const,
    };
    setCachedData("audit", [auditEntry, ...audits]);

    set({
      activity: getCachedData("activity"),
      audit: getCachedData("audit"),
    });

    supabase
      .from("emergency_alerts")
      .insert({
        kind,
        status: "triggered",
        triggered_by: "d0000000-0000-0000-0000-000000000001",
      })
      .then(() => {
        const refresh = getRefreshAll();
        if (refresh) refresh();
      });
  },

  clearEmergency: () => {
    set({ emergency: { active: false } });
    supabase
      .from("emergency_alerts")
      .update({ status: "resolved" })
      .eq("status", "triggered")
      .then(() => {
        const refresh = getRefreshAll();
        if (refresh) refresh();
      });
  },

  pushActivity: (a) => {
    const act = getCachedData<ActivityEntry>("activity");
    const entry: ActivityEntry = { ...a, id: uid(), at: now() };
    setCachedData("activity", [entry, ...act].slice(0, 60));
    set({ activity: getCachedData("activity") });
  },

  pushAudit: (a) => {
    const audits = getCachedData<AuditEntry>("audit");
    const entry: AuditEntry = { ...a, id: uid(), at: now() };
    setCachedData("audit", [entry, ...audits].slice(0, 100));
    set({ audit: getCachedData("audit") });
  },
}));
