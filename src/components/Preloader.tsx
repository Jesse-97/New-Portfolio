"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useSite } from "@/lib/store";

/**
 * A mono counter over black, tied to real loading: fonts, the merge data and the galaxy's first frame.
 * Each finished step raises the target; the counter eases toward it and the curtain lifts at 100.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const setReady = useSite((s) => s.setReady);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shown = { v: 0 };
    let target = 8;
    let done = false;
    const steps = { fonts: false, merges: false, scene: false };
    const render = () => {
      if (num.current) num.current.textContent = String(Math.round(shown.v)).padStart(3, "0");
    };
    const chase = () => {
      gsap.to(shown, { v: target, duration: 0.7, ease: "power2.out", overwrite: true, onUpdate: render, onComplete: maybeFinish });
    };
    const finish = () => {
      if (done) return;
      done = true;
      setReady();
      if (reduce) {
        gsap.to(el, { autoAlpha: 0, duration: 0.4, onComplete: () => el.remove() });
        return;
      }
      gsap
        .timeline({ onComplete: () => el.remove() })
        .to(".pl-line", { scaleX: 1, duration: 0.5, ease: "expo.out" }, 0)
        .to(el, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 0.25);
    };
    // Hold the counter on screen for at least 1.4 s, so it reads as an intro rather than a flash.
    const born = performance.now();
    function maybeFinish() {
      if (target < 100 || Math.round(shown.v) < 100) return;
      const wait = Math.max(0, 1400 - (performance.now() - born));
      if (wait) window.setTimeout(finish, wait);
      else finish();
    }
    const mark = (k: keyof typeof steps) => {
      if (steps[k]) return;
      steps[k] = true;
      target = 8 + Object.values(steps).filter(Boolean).length * (92 / 3);
      chase();
    };

    chase();
    document.fonts.ready.then(() => mark("fonts"));
    const unsub = useSite.subscribe((s) => {
      if (s.merges) mark("merges");
      if (s.sceneReady) mark("scene");
    });
    const s = useSite.getState();
    if (s.merges) mark("merges");
    if (s.sceneReady) mark("scene");
    // Never trap a visitor behind the curtain: a slow network or GPU still gets the page after 6 s.
    const bail = window.setTimeout(() => {
      target = 100;
      chase();
    }, 6000);
    return () => {
      unsub();
      window.clearTimeout(bail);
      gsap.killTweensOf(shown);
    };
  }, [setReady]);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-space px-6 py-6 font-mono text-xs uppercase text-muted md:px-8"
      aria-hidden="true"
    >
      <div className="flex justify-between">
        <span className="text-ink">BG / Observatory</span>
        <span>Loading 3,000 merges</span>
      </div>
      <div className="flex items-end justify-between">
        <span ref={num} className="font-display text-[clamp(5rem,18vw,16rem)] leading-[0.8] text-ink">
          000
        </span>
        <span className="pb-3">git/git · 2024–2026</span>
      </div>
      <span className="pl-line absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-conflict" />
    </div>
  );
}
