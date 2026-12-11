"use client";

import dynamic from "next/dynamic";
import SmoothScroll from "./SmoothScroll";
import MergeTooltip from "./MergeTooltip";
import SceneBoundary from "./canvas/SceneBoundary";

// three.js touches window on import, so the canvas never renders on the server.
const Scene = dynamic(() => import("./canvas/Scene"), { ssr: false });

export default function ClientShell() {
  return (
    <>
      <SmoothScroll />
      <SceneBoundary>
        <Scene />
      </SceneBoundary>
      <MergeTooltip />
    </>
  );
}
