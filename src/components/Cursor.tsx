"use client";

import { useEffect, useRef } from "react";
import { useSite } from "@/lib/store";

/**
 * A 10 px dot that sits exactly on the pointer, grows into a ring over links and buttons,
 * and into a lens over a star in the galaxy. Mouse and pen only; touch keeps the native behaviour.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dot.current;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!el || !fine) return;
    document.documentElement.classList.add("has-cursor");
    let overLink = false;
    const apply = () => {
      const star = useSite.getState().hovered !== null;
      el.dataset.mode = overLink ? "link" : star ? "lens" : "dot";
    };
    // Follow the pointer exactly: any easing here reads as input lag, because the system cursor is hidden.
    const move = (e: PointerEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      el.style.opacity = "1";
    };
    const over = (e: PointerEvent) => {
      overLink = !!(e.target as Element | null)?.closest?.("a, button, [data-magnetic]");
      apply();
    };
    const leave = () => (el.style.opacity = "0");
    const unsub = useSite.subscribe(apply);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      unsub();
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <div ref={dot} className="cursor" data-mode="dot" aria-hidden="true" />;
}
