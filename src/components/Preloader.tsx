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
    // The full counter plays once per visit; later page loads in the same tab only wait for the galaxy data.
    const repeat = document.documentElement.hasAttribute("data-seen");
    const shown = { v: 0 };
    let target = 8;
    let done = false;
    const steps = { fonts: false, merges: false, scene: false };
    const bar = el.querySelector<HTMLElement>(".pl-bar");
    const render = () => {
      if (num.current) num.current.textContent = String(Math.round(shown.v)).padStart(3, "0");
      if (bar) bar.style.transform = `scaleX(${shown.v / 100})`;
    };
    // Long, soft chases so the number glides between loading steps instead of jumping.
    const chase = () => {
      gsap.to(shown, { v: target, duration: 1.3, ease: "power1.out", overwrite: true, onUpdate: render, onComplete: maybeFinish });
    };
    // Between real steps, creep forward a little so the counter never sits frozen.
    const creep = window.setInterval(() => {
      if (done || target >= 100) return;
      const cap = Math.min(96, target + 14);
      if (shown.v < cap - 0.5) {
        target = Math.min(cap, target + 1.5);
        chase();
      }
    }, 260);
    const finish = () => {
      if (done) return;
      done = true;
      try {
        sessionStorage.setItem("bg-intro", "1");
      } catch {}
      setReady();
      if (repeat) {
        gsap.to(el, { autoAlpha: 0, duration: 0.6, ease: "power2.out", onComplete: () => el.remove() });
        return;
      }
      if (reduce) {
        gsap.to(el, { autoAlpha: 0, duration: 0.4, onComplete: () => el.remove() });
        return;
      }
      // Content lifts away, the bar flares, then the black dissolves into the galaxy behind it.
      gsap
        .timeline({ onComplete: () => el.remove() })
        .to(".pl-glow", { opacity: 1, duration: 0.35, ease: "power2.out" }, 0)
        .to(".pl-item", { yPercent: -40, autoAlpha: 0, duration: 0.8, ease: "power3.in", stagger: 0.05 }, 0.15)
        .to(".pl-track", { autoAlpha: 0, duration: 0.6, ease: "power2.inOut" }, 0.55)
        .to(el, { autoAlpha: 0, duration: 1.1, ease: "power2.inOut" }, 0.6);
    };
    // Hold the counter on screen for at least 1.4 s, so it reads as an intro rather than a flash.
    const born = performance.now();
    function maybeFinish() {
      if (target < 100 || Math.round(shown.v) < 100) return;
      const wait = repeat ? 0 : Math.max(0, 1400 - (performance.now() - born));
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
      window.clearInterval(creep);
      gsap.killTweensOf(shown);
    };
  }, [setReady]);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-space px-6 py-6 font-mono text-xs uppercase text-muted md:px-8"
      aria-hidden="true"
    >
      <div className="pl-item flex justify-between">
        <span className="text-ink">BG / Observatory</span>
        <span>Loading 3,000 merges</span>
      </div>
      <div className="pl-item flex items-end justify-between pb-6">
        <span ref={num} className="font-display text-[clamp(5rem,18vw,16rem)] leading-[0.8] text-ink">
          000
        </span>
        <span className="pb-3">git/git · 2024–2026</span>
      </div>
      <div className="pl-track absolute inset-x-6 bottom-6 h-[3px] overflow-visible rounded-full bg-hairline md:inset-x-8">
        <div className="pl-bar relative h-full origin-left rounded-full bg-conflict shadow-[0_0_12px_rgba(255,70,70,0.7)]" style={{ transform: "scaleX(0)" }}>
          <span className="pl-glow absolute -right-1 top-1/2 size-2 -translate-y-1/2 rounded-full bg-ink opacity-0 shadow-[0_0_18px_6px_rgba(255,70,70,0.9)]" />
        </div>
      </div>
    </div>
  );
}
