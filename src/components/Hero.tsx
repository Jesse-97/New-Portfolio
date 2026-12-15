"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useSite } from "@/lib/store";
import Magnetic from "./Magnetic";

gsap.registerPlugin(SplitText, useGSAP);

const NAV = [
  { href: "#work", label: "Projects" },
  { href: "#gitrisk", label: "GitRisk" },
  { href: "#about", label: "About me" },
  { href: "#contact", label: "Get in touch" },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const ready = useSite((s) => s.ready);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const first = SplitText.create(".name-first", { type: "chars" });
        const last = SplitText.create(".name-last", { type: "chars", charsClass: "char" });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.25 });
        tl.from(first.chars, { yPercent: 40, autoAlpha: 0, duration: 1.2, stagger: 0.05 })
          .from(last.chars, { yPercent: -40, autoAlpha: 0, duration: 1.2, stagger: 0.04 }, "<0.15")
          .from(".hero-fade", { autoAlpha: 0, y: 14, duration: 0.9, stagger: 0.08 }, "-=0.7")
          .from(".hud-corner", { autoAlpha: 0, scale: 0.6, duration: 0.8, stagger: 0.05 }, "<");
        const exit = gsap.to(".hero-name", {
          yPercent: -18,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 30%", scrub: true },
        });
        return () => {
          exit.scrollTrigger?.kill();
          exit.kill();
          first.revert();
          last.revert();
        };
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} id="top" className="relative flex min-h-svh flex-col justify-between px-6 py-6 md:px-8">
      <span className="hud-corner pointer-events-none absolute left-3 top-3 size-4 border-l border-t border-muted/60" />
      <span className="hud-corner pointer-events-none absolute right-3 top-3 size-4 border-r border-t border-muted/60" />
      <span className="hud-corner pointer-events-none absolute bottom-3 left-3 size-4 border-b border-l border-muted/60" />
      <span className="hud-corner pointer-events-none absolute bottom-3 right-3 size-4 border-b border-r border-muted/60" />

      <header className="hero-fade flex flex-wrap items-start justify-between gap-4 font-mono text-xs uppercase text-muted">
        <div className="flex flex-col gap-1">
          <span className="text-ink">BG / Observatory</span>
          <span>3,000 merges · git/git</span>
        </div>
        <nav aria-label="Main" className="flex flex-wrap justify-end gap-x-1 whitespace-nowrap">
          {NAV.map((n) => (
            <Magnetic key={n.label}>
              <a href={n.href} className="block px-3 py-3 transition-colors duration-300 hover:text-ink">
                [ {n.label} ]
              </a>
            </Magnetic>
          ))}
        </nav>
        <div className="hidden flex-col gap-1 text-right md:flex">
          <span>Every dot is a real merge</span>
          <span>
            <span className="text-conflict">●</span> conflicted · <span className="text-clean">●</span> clean
          </span>
        </div>
      </header>

      <div className="flex flex-col gap-6 pb-4">
        <h1 className="hero-name flex flex-col font-display uppercase leading-[0.82] tracking-[-0.01em]">
          <span className="name-first text-[clamp(4rem,22vw,19rem)] text-ink">Brooke</span>
          <span className="name-last name-outline self-end text-[clamp(4rem,22vw,19rem)]" aria-label="Greeman">
            Greeman
          </span>
        </h1>
        <div className="hero-fade flex flex-wrap items-end justify-between gap-4 font-mono text-xs uppercase text-muted">
          <span>Connecting the dots, one star at a time ✦</span>
          <span className="hidden pointer-fine:inline">Hover a star to read its merge.</span>
          <span>Scroll to descend ↓</span>
        </div>
      </div>
    </section>
  );
}
