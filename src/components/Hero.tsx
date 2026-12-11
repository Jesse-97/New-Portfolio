"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, useGSAP);

const NAV = [
  { href: "#work", label: "Work" },
  { href: "https://github.com/Jesse-97/GitRisk", label: "GitRisk" },
  { href: "#contact", label: "Get in touch" },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(".hero-title", { type: "chars,words", mask: "chars" });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.4 });
        tl.from(split.chars, { yPercent: 110, duration: 1.1, stagger: 0.022 })
          .from(".hero-fade", { autoAlpha: 0, y: 14, duration: 0.9, stagger: 0.08 }, "-=0.7")
          .from(".hud-corner", { autoAlpha: 0, scale: 0.6, duration: 0.8, stagger: 0.05 }, "<");
        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex min-h-svh flex-col justify-between px-6 py-6 md:px-8">
      <span className="hud-corner pointer-events-none absolute left-3 top-3 size-4 border-l border-t border-muted/60" />
      <span className="hud-corner pointer-events-none absolute right-3 top-3 size-4 border-r border-t border-muted/60" />
      <span className="hud-corner pointer-events-none absolute bottom-3 left-3 size-4 border-b border-l border-muted/60" />
      <span className="hud-corner pointer-events-none absolute bottom-3 right-3 size-4 border-b border-r border-muted/60" />

      <header className="hero-fade flex flex-wrap items-start justify-between gap-4 font-mono text-xs uppercase text-muted">
        <div className="flex flex-col gap-1">
          <span className="text-ink">BG / Observatory</span>
          <span>3,000 merges · git/git</span>
        </div>
        <nav aria-label="Main" className="flex gap-1">
          {NAV.map((n) => (
            <a key={n.label} href={n.href} className="px-3 py-3 transition-colors duration-300 hover:text-ink">
              [ {n.label} ]
            </a>
          ))}
        </nav>
        <div className="hidden flex-col gap-1 text-right md:flex">
          <span>Every dot is a real merge</span>
          <span>
            <span className="text-conflict">●</span> conflicted · <span className="text-clean">●</span> clean
          </span>
        </div>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-8 pb-6">
        <h1 className="hero-title max-w-4xl text-5xl font-light leading-[1.02] tracking-[-0.03em] md:text-7xl lg:text-[5.5rem]">
          Brooke Greeman maps the <em className="font-serif font-normal text-conflict">chaos</em> inside real data.
        </h1>
        <div className="hero-fade flex max-w-xs flex-col items-start gap-3 font-mono text-xs uppercase text-muted md:items-end md:text-right">
          <span className="pointer-fine:inline hidden">Hover a star to read its merge.</span>
          <span className="pointer-fine:hidden">Every dot is a real merge.</span>
          <span>Scroll to descend ↓</span>
        </div>
      </div>
    </section>
  );
}
