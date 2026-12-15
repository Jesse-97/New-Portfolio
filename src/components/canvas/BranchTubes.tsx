/* eslint-disable react-hooks/immutability -- three.js objects are mutable by design; only touched in useFrame. */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSite } from "@/lib/store";

const SEG = 96;
const RADIAL = 8;

/**
 * The one-merge chapter: two branches leave the merge base, drift apart and meet again at the featured star,
 * where they collide. Built facing the camera, in the star's local space, and drawn on with scroll.
 */
export default function BranchTubes({ at }: { at: THREE.Vector3 }) {
  const root = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Mesh>(null);

  const parts = useMemo(() => {
    const curve = (pts: [number, number][]) =>
      new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)));
    // Main moved 803 commits, so its arc swings wide; the topic branch stays close to the base line.
    const main = new THREE.TubeGeometry(curve([[-1, 0], [-0.76, 0.24], [-0.36, 0.34], [-0.1, 0.16], [0, 0]]), SEG, 0.011, RADIAL);
    const topic = new THREE.TubeGeometry(curve([[-1, 0], [-0.68, -0.1], [-0.32, -0.15], [-0.08, -0.07], [0, 0]]), SEG, 0.008, RADIAL);
    const mainMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#c9ccff").multiplyScalar(1.5), transparent: true, toneMapped: false });
    const topicMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#7c83ff").multiplyScalar(1.8), transparent: true, toneMapped: false });
    const base = new THREE.SphereGeometry(0.03, 16, 16);
    const baseMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ededed").multiplyScalar(1.4), transparent: true, toneMapped: false });
    const hitMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff4646").multiplyScalar(2.2), transparent: true, toneMapped: false });
    main.setDrawRange(0, 0);
    topic.setDrawRange(0, 0);
    return { main, topic, mainMat, topicMat, base, baseMat, hitMat, count: SEG * RADIAL * 6 };
  }, []);

  useEffect(
    () => () => {
      Object.values(parts).forEach((p) => typeof p === "object" && "dispose" in p && p.dispose());
    },
    [parts],
  );

  const parentQ = useMemo(() => new THREE.Quaternion(), []);

  useFrame((state) => {
    const g = root.current;
    if (!g) return;
    const { dive: d, outro } = useSite.getState();
    // Face the camera: undo the galaxy's rotation, then take the camera's.
    g.parent?.getWorldQuaternion(parentQ);
    g.quaternion.copy(parentQ.invert()).multiply(state.camera.quaternion);

    const show = THREE.MathUtils.smoothstep(d, 0.38, 0.48) * (1 - outro);
    const draw = THREE.MathUtils.clamp((d - 0.45) / 0.35, 0, 1);
    const cut = (k: number) => Math.floor((parts.count * k) / 6) * 6;
    parts.main.setDrawRange(0, cut(draw));
    parts.topic.setDrawRange(0, cut(Math.min(1, draw * 1.08)));
    parts.mainMat.opacity = parts.topicMat.opacity = parts.baseMat.opacity = show;
    g.visible = show > 0.001;

    const hit = THREE.MathUtils.smoothstep(d, 0.8, 0.86);
    const p = pulse.current;
    if (p) {
      const beat = 1 + 0.35 * Math.max(0, Math.sin(state.clock.elapsedTime * 5));
      p.scale.setScalar(hit * beat);
      parts.hitMat.opacity = hit * (1 - outro);
    }
  });

  return (
    <group ref={root} position={at}>
      <mesh geometry={parts.main} material={parts.mainMat} />
      <mesh geometry={parts.topic} material={parts.topicMat} />
      <mesh geometry={parts.base} material={parts.baseMat} position={[-1, 0, 0]} />
      <mesh ref={pulse} geometry={parts.base} material={parts.hitMat} scale={0} />
    </group>
  );
}
