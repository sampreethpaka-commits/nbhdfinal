import { create } from "zustand";
import { Visitor, VisitorStatus } from "@/types";
import { getCachedData, setCachedData } from "@/repositories/cache/offline.cache";
import { VisitorService } from "@/services";

interface VisitorState {
  visitors: Visitor[];
  addVisitor: (v: Omit<Visitor, "id" | "status" | "createdAt">) => string;
  setVisitorStatus: (id: string, status: VisitorStatus, by: string) => void;
  refreshVisitors: () => void;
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

export const useVisitorStore = create<VisitorState>((set) => ({
  visitors: [],
  refreshVisitors: () => {
    set({ visitors: getCachedData("visitors") });
  },
  addVisitor: (v) => {
    const id = uid();
    const visitor: Visitor = { ...v, id, status: "pending", createdAt: now() };
    const current = getCachedData<Visitor>("visitors");
    setCachedData("visitors", [visitor, ...current]);
    set({ visitors: getCachedData("visitors") });

    VisitorService.addVisitor(v).then(() => {
      set({ visitors: getCachedData("visitors") });
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
    return id;
  },
  setVisitorStatus: (id, status, by) => {
    VisitorService.setVisitorStatus(id, status, by).then(() => {
      set({ visitors: getCachedData("visitors") });
      const refresh = getRefreshAll();
      if (refresh) refresh();
    });
  },
}));
