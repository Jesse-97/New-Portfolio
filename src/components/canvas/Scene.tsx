"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Noise, ChromaticAberration } from "@react-three/postprocessing";
import * as THREE from "three";
import Galaxy from "./Galaxy";
import { loadMerges, useSite } from "@/lib/store";

function Effects() {
  const tier = useSite((s) => s.tier);
  if (tier === "low") {
    return (
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.9} luminanceThreshold={0.15} mipmapBlur />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={1.15} luminanceThreshold={0.12} luminanceSmoothing={0.3} mipmapBlur />
      <ChromaticAberration offset={new THREE.Vector2(0.0006, 0.0006)} radialModulation={false} modulationOffset={0} />
      <Noise opacity={0.04} />
    </EffectComposer>
  );
}

/** The single WebGL canvas for the whole site, fixed behind the HTML. */
export default function Scene() {
  const tier = useSite((s) => s.tier);
  const setTier = useSite((s) => s.setTier);
  const setMerges = useSite((s) => s.setMerges);
  const setPointer = useSite((s) => s.setPointer);
  // Touch screens have no hover, so leave the canvas listening only to itself (it sits behind the page):
  // otherwise every finger drag on the projects carousel also raycasts through the whole galaxy.
  const [fine] = useState(() => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches);

  useEffect(() => {
    const small = window.matchMedia("(max-width: 768px)").matches;
    const weak = (navigator.hardwareConcurrency ?? 8) <= 4;
    if (small || weak) setTier("low");
    loadMerges()
      .then(setMerges)
      .catch((err) => console.error("[galaxy]", err));
  }, [setMerges, setTier]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [setPointer]);

  return (
    <div className="fixed inset-0 -z-10" aria-hidden="true">
      <Canvas
        dpr={tier === "high" ? [1, 1.75] : 1}
        camera={{ position: [0, 1.6, 10.5], fov: 50, near: 0.1, far: 100 }}
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
        raycaster={{ params: { Points: { threshold: 0.09 } } as THREE.Raycaster["params"] }}
        onCreated={({ gl }) => gl.setClearColor("#070707")}
        // The page content sits above the canvas, so listen on the body and map client coordinates.
        eventSource={typeof document === "undefined" || !fine ? undefined : document.body}
        eventPrefix="client"
      >
        <PerformanceMonitor onDecline={() => setTier("low")} flipflops={2} />
        <Suspense fallback={null}>
          <Galaxy />
          <Effects />
        </Suspense>
      </Canvas>
    </div>
  );
}
