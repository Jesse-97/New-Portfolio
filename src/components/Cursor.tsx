"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useSite } from "@/lib/store";

/**
 * A 10 px dot that trails the pointer, grows into a ring over links and buttons,
 * and into a lens over a star in the galaxy. Mouse and pen only; touch keeps the native behaviour.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dot.current;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!el || !fine) return;
    document.documentElement.classList.add("has-cursor");
    const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
    let overLink = false;
    const apply = () => {
      const star = useSite.getState().hovered !== null;
      el.dataset.mode = overLink ? "link" : star ? "lens" : "dot";
    };
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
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
