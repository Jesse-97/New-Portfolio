"use client";

import { useEffect, useRef } from "react";
import { useSite } from "@/lib/store";

/** A small HUD label that follows the cursor while it rests on a merge in the galaxy. */
export default function MergeTooltip() {
  const hovered = useSite((s) => s.hovered);
  const merges = useSite((s) => s.merges);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (box.current) box.current.style.transform = `translate3d(${e.clientX + 18}px, ${e.clientY + 18}px, 0)`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    document.body.style.cursor = hovered === null ? "" : "crosshair";
  }, [hovered]);

  const show = hovered !== null && merges !== null;
  const hot = show && merges.conflicted[hovered] === 1;

  return (
    <div
      ref={box}
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed left-0 top-0 z-40 border border-hairline bg-space/80 px-3 py-2 font-mono text-[11px] uppercase leading-relaxed tracking-wide text-ink backdrop-blur-sm transition-opacity duration-200 ${show ? "opacity-100" : "opacity-0"}`}
    >
      {show && (
        <>
          <div>
            merge {merges.sha[hovered]} · {merges.date[hovered]}
          </div>
          <div>
            <span className={hot ? "text-conflict" : "text-clean"}>{hot ? "conflict" : "clean"}</span> · risk{" "}
            {merges.risk[hovered].toFixed(2)}
          </div>
        </>
      )}
    </div>
  );
}
