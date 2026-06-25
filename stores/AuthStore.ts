import { create } from "zustand";
import { Role } from "@/types";

interface AuthState {
  introPlayed: boolean;
  setIntroPlayed: (v: boolean) => void;
  currentRole: Role;
  setRole: (r: Role) => void;
  demoMode: boolean;
  toggleDemo: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  introPlayed: false,
  setIntroPlayed: (v) => set({ introPlayed: v }),
  currentRole: "resident",
  setRole: (r) => set({ currentRole: r }),
  demoMode: true,
  toggleDemo: () => set((s) => ({ demoMode: !s.demoMode })),
}));
