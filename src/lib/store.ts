import { create } from "zustand";

export type Tier = "high" | "low";

export type Merges = {
  n: number;
  sha: string[];
  date: string[];
  conflicted: Uint8Array;
  risk: Float32Array;
};

export type Featured = {
  index: number;
  sha: string;
  date: string;
  subject: string;
  conflicted: boolean;
  conflictedFiles: string[];
  risk: number;
  features: Record<string, number | null>;
};

type State = {
  merges: Merges | null;
  featured: Featured | null;
  /** The galaxy has drawn its first frame, or WebGL is unavailable and it never will. */
  sceneReady: boolean;
  /** The preloader has finished and the intro animations may run. */
  ready: boolean;
  /** 0..1 progress through the dive and one-merge chapters, written by ScrollTrigger. */
  dive: number;
  /** 0..1 progress of the pull-out into the projects chapter. */
  proj: number;
  /** 0..1 fade of the 3D scene as the result chapters take over. */
  outro: number;
  hovered: number | null;
  tier: Tier;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
  setMerges: (m: Merges) => void;
  setFeatured: (f: Featured) => void;
  setSceneReady: () => void;
  setReady: () => void;
  setDive: (d: number) => void;
  setProj: (p: number) => void;
  setOutro: (o: number) => void;
  setHovered: (i: number | null) => void;
  setTier: (t: Tier) => void;
  setReducedMotion: (r: boolean) => void;
  setPointer: (x: number, y: number) => void;
};

export const useSite = create<State>((set) => ({
  merges: null,
  featured: null,
  sceneReady: false,
  ready: false,
  dive: 0,
  proj: 0,
  outro: 0,
  hovered: null,
  tier: "high",
  reducedMotion: false,
  pointer: { x: 0, y: 0 },
  setMerges: (merges) => set({ merges }),
  setFeatured: (featured) => set({ featured }),
  setSceneReady: () => set({ sceneReady: true }),
  setReady: () => set({ ready: true }),
  setDive: (dive) => set({ dive }),
  setProj: (proj) => set({ proj }),
  setOutro: (outro) => set({ outro }),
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

export async function loadFeatured(): Promise<Featured> {
  const res = await fetch("/data/featured.json");
  if (!res.ok) throw new Error(`featured.json: HTTP ${res.status}`);
  return (await res.json()) as Featured;
}
