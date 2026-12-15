/* eslint-disable react-hooks/immutability -- three.js uniforms are mutable by design; they are only written in effects and useFrame, never read during render. */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "gsap";
import { useSite, type Merges } from "@/lib/store";
import BranchTubes from "./BranchTubes";

const CONFLICT = new THREE.Color("#ff4646");
const CLEAN = new THREE.Color("#c9ccff");
const CLEAN_DIM = new THREE.Color("#7c83ff");
const ARMS = 3;
const LOW_TIER_POINTS = 1000;
const HOME = new THREE.Vector3(0, 1.6, 10.5);
const ORIGIN = new THREE.Vector3(0, 0, 0);
const UP = new THREE.Vector3(0, 1, 0);
/** High over the disc, so the galaxy turns under the projects carousel like a record. */
// Far out and low, so the whole disc sits behind the terminal like a horizon.
const FAR = new THREE.Vector3(0, 4.2, 12.5);
const TOP = new THREE.Vector3(0, 11.5, 5.2);

/** Deterministic 0..1 noise from an integer, so the galaxy looks the same on every visit. */
function hash(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Where merge number `src` (0 = oldest of `n`) sits in the galaxy, in the galaxy group's local space. */
export function pointPosition(src: number, n: number, out = new THREE.Vector3()) {
  const t = src / Math.max(1, n - 1);
  const arm = src % ARMS;
  const radius = 0.35 + Math.pow(t, 0.8) * 6.2;
  const spread = 0.18 + t * 0.55;
  const angle = radius * 0.85 + (arm / ARMS) * Math.PI * 2 + (hash(src, 1) - 0.5) * spread;
  const jitterR = (hash(src, 2) - 0.5) * spread * 1.4;
  return out.set(
    Math.cos(angle) * (radius + jitterR),
    (hash(src, 3) - 0.5) * (0.5 - t * 0.3),
    Math.sin(angle) * (radius + jitterR),
  );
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

  const p = new THREE.Vector3();
  keep.forEach((src, i) => {
    pointPosition(src, m.n, p).toArray(position, i * 3);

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
  uniform float uFeatured;
  uniform float uFocus;
  uniform float uDim;
  attribute vec3 aScatter;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;
  attribute float aIndex;
  varying vec3 vColor;
  varying float vHover;
  varying float vDim;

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
    float me = step(abs(aIndex - uFeatured), 0.5);
    // While diving, every other star fades back and shrinks so the featured merge carries the frame.
    vDim = mix(1.0, mix(0.18, 1.0, me), uFocus) * uDim;
    gl_PointSize *= mix(1.0, mix(0.55, 1.6, me), uFocus);
    vColor = mix(aColor, vec3(1.0), vHover * 0.6);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vHover;
  varying float vDim;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.18, 0.0, d);
    float glow = smoothstep(0.5, 0.0, d) * 0.55;
    float alpha = core + glow;
    gl_FragColor = vec4(vColor * (0.8 + core) * vDim, alpha * vDim);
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
          uFeatured: { value: -1 },
          uFocus: { value: 0 },
          uDim: { value: 1 },
        },
      }),
    [],
  );

  useEffect(() => () => geometry?.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    material.uniforms.uTwinkle.value = reducedMotion ? 0 : 1;
  }, [material, reducedMotion]);

  const ready = useSite((s) => s.ready);
  const featured = useSite((s) => s.featured);
  const setSceneReady = useSite((s) => s.setSceneReady);
  const featLocal = useMemo(
    () => (merges && featured ? pointPosition(featured.index, merges.n) : null),
    [merges, featured],
  );
  useEffect(() => {
    material.uniforms.uFeatured.value = featured?.index ?? -1;
  }, [material, featured]);
  useEffect(() => {
    if (geometry) setSceneReady();
  }, [geometry, setSceneReady]);

  // Fly the points in from scattered space once the preloader lifts.
  useEffect(() => {
    if (!geometry || !ready) return;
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
  }, [geometry, material, reducedMotion, ready]);

  // Keep the hover highlight in sync with the store without re-rendering React.
  useEffect(
    () =>
      useSite.subscribe((s) => {
        material.uniforms.uHover.value = s.hovered ?? -1;
      }),
    [material],
  );

  // Scratch vectors for the camera rig, reused every frame.
  const rig = useMemo(
    () => ({
      target: new THREE.Vector3(),
      end: new THREE.Vector3(),
      look: new THREE.Vector3(),
      lookEnd: new THREE.Vector3(),
      right: new THREE.Vector3(),
      fly: 0,
      out: 0,
      pull: 0,
      base: new THREE.Vector3(),
    }),
    [],
  );

  useFrame((state, delta) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
    const g = group.current;
    if (!g) return;
    const { pointer, dive, proj } = useSite.getState();
    // Scroll drives the flight; the camera follows the finger, so no easing beyond a light smoothing.
    const raw = reducedMotion || !featLocal ? 0 : Math.min(1, dive / 0.45);
    const goal = raw * raw * (3 - 2 * raw);
    rig.fly += (goal - rig.fly) * (1 - Math.exp(-delta * 8));
    // After the merge, the terminal chapter pulls the camera back out to a wide, slowly turning view of the
    // whole galaxy instead of fading it away (out).
    const oRaw = reducedMotion ? 0 : THREE.MathUtils.clamp(useSite.getState().outro, 0, 1);
    rig.out += (oRaw * oRaw * (3 - 2 * oRaw) - rig.out) * (1 - Math.exp(-delta * 4));
    const out = rig.out;
    const fly = rig.fly * (1 - out);
    // Leaving the hero, the camera swings up over the disc for the projects chapter (pull), and the dive later
    // flies from there into the merge (fly).
    const pRaw = reducedMotion ? 0 : THREE.MathUtils.clamp(proj, 0, 1);
    rig.pull += (pRaw * pRaw * (3 - 2 * pRaw) - rig.pull) * (1 - Math.exp(-delta * 6));
    const pull = rig.pull;
    material.uniforms.uFocus.value = fly;
    material.uniforms.uDim.value = (1 - 0.45 * pull * (1 - fly) * (1 - out)) * (1 - 0.15 * out);

    if (!reducedMotion) {
      // Calm drift, a slow record-like turn under the projects, a short warp spin mid-swing, and stillness in the merge.
      const turn = 0.035 + 0.035 * pull + 0.9 * Math.sin(Math.PI * pull);
      g.rotation.y += delta * turn * (1 - fly);
    }
    const ease = 1 - Math.exp(-delta * 2.5);
    const lean = 1 - fly;
    g.rotation.x += (0.32 + pointer.y * 0.12 * lean - g.rotation.x) * ease;
    g.rotation.z += (pointer.x * -0.08 * lean - g.rotation.z) * ease;

    const cam = state.camera;
    rig.base.lerpVectors(HOME, TOP, pull);
    if (out > 0) rig.base.lerp(FAR, out);
    if (featLocal && fly > 0.0001) {
      g.updateMatrixWorld();
      rig.target.copy(featLocal).applyMatrix4(g.matrixWorld);
      // End close to the merge, on the line back toward the home view. Portrait screens back off
      // until the 1-unit-wide branch loop fits across, and frame it in the upper half above the panel.
      const aspect = state.size.width / state.size.height;
      const portrait = aspect < 1;
      const dist = portrait ? Math.max(2.4, 0.7 / (Math.tan(THREE.MathUtils.degToRad(25)) * aspect)) : 2.4;
      rig.end.copy(rig.base).sub(rig.target).normalize().multiplyScalar(dist).add(rig.target);
      // Landscape: aim left of the star so it sits right of centre, clear of the panel on the left.
      rig.right.copy(rig.target).sub(rig.end).normalize().cross(UP).normalize();
      rig.lookEnd.copy(rig.target).addScaledVector(rig.right, portrait ? -0.5 : -0.82);
      if (portrait) rig.lookEnd.y -= dist * 0.22;
      cam.position.lerpVectors(rig.base, rig.end, fly);
      rig.look.lerpVectors(ORIGIN, rig.lookEnd, fly);
    } else {
      cam.position.copy(rig.base);
      rig.look.copy(ORIGIN);
    }

    cam.lookAt(rig.look);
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
      {featLocal && !reducedMotion && <BranchTubes at={featLocal} />}
    </group>
  );
}
