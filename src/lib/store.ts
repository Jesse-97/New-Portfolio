import { create } from "zustand";

export type Tier = "high" | "low";

export type Merges = {
  n: number;
  sha: string[];
  date: string[];
  conflicted: Uint8Array;
  risk: Float32Array;
};

type State = {
  merges: Merges | null;
  hovered: number | null;
  tier: Tier;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
  setMerges: (m: Merges) => void;
  setHovered: (i: number | null) => void;
  setTier: (t: Tier) => void;
  setReducedMotion: (r: boolean) => void;
  setPointer: (x: number, y: number) => void;
};

export const useSite = create<State>((set) => ({
  merges: null,
  hovered: null,
  tier: "high",
  reducedMotion: false,
  pointer: { x: 0, y: 0 },
  setMerges: (merges) => set({ merges }),
  setHovered: (hovered) => set({ hovered }),
  setTier: (tier) => set({ tier }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setPointer: (x, y) => set({ pointer: { x, y } }),
}));

type RawPoints = {
  n: number;
  sha: string[];
  date: string[];
  conflicted: number[];
  risk: number[];
};

export async function loadMerges(): Promise<Merges> {
  const res = await fetch("/data/points.json");
  if (!res.ok) throw new Error(`points.json: HTTP ${res.status}`);
  const raw = (await res.json()) as RawPoints;
  return {
    n: raw.n,
    sha: raw.sha,
    date: raw.date,
    conflicted: Uint8Array.from(raw.conflicted),
    risk: Float32Array.from(raw.risk),
  };
}
