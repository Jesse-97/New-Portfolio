/* eslint-disable react-hooks/immutability -- three.js uniforms are mutable by design; they are only written in effects and useFrame, never read during render. */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "gsap";
import { useSite, type Merges } from "@/lib/store";

const CONFLICT = new THREE.Color("#ff4646");
const CLEAN = new THREE.Color("#c9ccff");
const CLEAN_DIM = new THREE.Color("#7c83ff");
const ARMS = 3;
const LOW_TIER_POINTS = 1000;

/** Deterministic 0..1 noise from an integer, so the galaxy looks the same on every visit. */
function hash(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Lays the merges out as a spiral galaxy: oldest merges at the core, newest on the rim.
 * Colour comes from the real conflict label, size and glow from the model's risk score.
 */
function buildGeometry(m: Merges, keep: number[]) {
  const n = keep.length;
  const position = new Float32Array(n * 3);
  const scatter = new Float32Array(n * 3);
  const color = new Float32Array(n * 3);
  const size = new Float32Array(n);
  const seed = new Float32Array(n);
  const index = new Float32Array(n);

  keep.forEach((src, i) => {
    const t = src / Math.max(1, m.n - 1);
    const arm = src % ARMS;
    const radius = 0.35 + Math.pow(t, 0.8) * 6.2;
    const spread = 0.18 + t * 0.55;
    const angle = radius * 0.85 + (arm / ARMS) * Math.PI * 2 + (hash(src, 1) - 0.5) * spread;
    const jitterR = (hash(src, 2) - 0.5) * spread * 1.4;
    position[i * 3] = Math.cos(angle) * (radius + jitterR);
    position[i * 3 + 1] = (hash(src, 3) - 0.5) * (0.5 - t * 0.3);
    position[i * 3 + 2] = Math.sin(angle) * (radius + jitterR);

    const theta = hash(src, 4) * Math.PI * 2;
    const phi = Math.acos(2 * hash(src, 5) - 1);
    const far = 14 + hash(src, 6) * 10;
    scatter[i * 3] = far * Math.sin(phi) * Math.cos(theta);
    scatter[i * 3 + 1] = far * Math.cos(phi);
    scatter[i * 3 + 2] = far * Math.sin(phi) * Math.sin(theta);

    const hot = m.conflicted[src] === 1;
    const c = hot ? CONFLICT : hash(src, 7) < 0.25 ? CLEAN_DIM : CLEAN;
    color.set([c.r, c.g, c.b], i * 3);
    const risk = m.risk[src];
    size[i] = hot ? 4.2 + risk * 2.6 : 2.8 + risk * 2 + hash(src, 8) * 1.8;
    seed[i] = hash(src, 9) * 100;
    index[i] = src;
  });

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  g.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
  g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  g.setAttribute("aIndex", new THREE.BufferAttribute(index, 1));
  g.computeBoundingSphere();
  return g;
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uPixelRatio;
  uniform float uHover;
  uniform float uTwinkle;
  attribute vec3 aScatter;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;
  attribute float aIndex;
  varying vec3 vColor;
  varying float vHover;

  void main() {
    float delay = fract(aSeed) * 0.35;
    float k = clamp((uReveal - delay) / (1.0 - 0.35), 0.0, 1.0);
    k = 1.0 - pow(1.0 - k, 4.0);
    vec3 p = mix(aScatter, position, k);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    vHover = step(abs(aIndex - uHover), 0.5);
    float twinkle = 1.0 + uTwinkle * 0.25 * sin(uTime * 1.7 + aSeed);
    float s = aSize * twinkle * (1.0 + vHover * 2.5);
    gl_PointSize = s * uPixelRatio * (9.0 / -mv.z);
    vColor = mix(aColor, vec3(1.0), vHover * 0.6);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vHover;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.18, 0.0, d);
    float glow = smoothstep(0.5, 0.0, d) * 0.55;
    float alpha = core + glow;
    gl_FragColor = vec4(vColor * (0.8 + core), alpha);
  }
`;

export default function Galaxy() {
  const merges = useSite((s) => s.merges);
  const tier = useSite((s) => s.tier);
  const reducedMotion = useSite((s) => s.reducedMotion);
  const setHovered = useSite((s) => s.setHovered);
  const group = useRef<THREE.Group>(null);
  const { gl } = useThree();

  const keep = useMemo(() => {
    if (!merges) return [];
    const all = Array.from({ length: merges.n }, (_, i) => i);
    if (tier === "high" || merges.n <= LOW_TIER_POINTS) return all;
    // Phones: keep every conflicted merge and an even sample of clean ones.
    const hot = all.filter((i) => merges.conflicted[i] === 1);
    const cold = all.filter((i) => merges.conflicted[i] !== 1);
    const step = cold.length / Math.max(1, LOW_TIER_POINTS - hot.length);
    const sampled = Array.from({ length: Math.min(cold.length, LOW_TIER_POINTS - hot.length) }, (_, i) =>
      cold.at(Math.floor(i * step)) as number,
    );
    return [...hot, ...sampled].sort((a, b) => a - b);
  }, [merges, tier]);

  const geometry = useMemo(() => (merges ? buildGeometry(merges, keep) : null), [merges, keep]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uPixelRatio: { value: 1 },
          uHover: { value: -1 },
          uTwinkle: { value: 1 },
        },
      }),
    [],
  );

  useEffect(() => () => geometry?.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    material.uniforms.uTwinkle.value = reducedMotion ? 0 : 1;
  }, [material, reducedMotion]);

  // Fly the points in from scattered space once the data has loaded.
  useEffect(() => {
    if (!geometry) return;
    const u = material.uniforms.uReveal;
    if (reducedMotion) {
      u.value = 1;
      return;
    }
    u.value = 0;
    const tween = gsap.to(u, { value: 1, duration: 2.6, ease: "expo.out", delay: 0.15 });
    return () => {
      tween.kill();
    };
  }, [geometry, material, reducedMotion]);

  // Keep the hover highlight in sync with the store without re-rendering React.
  useEffect(
    () =>
      useSite.subscribe((s) => {
        material.uniforms.uHover.value = s.hovered ?? -1;
      }),
    [material],
  );

  useFrame((state, delta) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
    const g = group.current;
    if (!g) return;
    if (!reducedMotion) g.rotation.y += delta * 0.035;
    const { x, y } = useSite.getState().pointer;
    const ease = 1 - Math.exp(-delta * 2.5);
    g.rotation.x += (0.32 + y * 0.12 - g.rotation.x) * ease;
    g.rotation.z += (x * -0.08 - g.rotation.z) * ease;
  });

  if (!geometry) return null;

  const pick = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const i = e.index;
    if (i === undefined) return;
    const src = keep.at(i);
    if (src !== undefined) setHovered(src);
  };

  return (
    <group ref={group} rotation={[0.32, 0, 0]}>
      <points
        geometry={geometry}
        material={material}
        onPointerMove={pick}
        onPointerOut={() => setHovered(null)}
      />
    </group>
  );
}
