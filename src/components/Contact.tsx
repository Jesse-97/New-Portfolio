"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Magnetic from "./Magnetic";

const EMAIL = "bgreeman97@gmail.com";

/** Scatter a handful of small stars from a point, like the galaxy breaking off a piece. */
function burst(x: number, y: number) {
  for (let i = 0; i < 18; i++) {
    const s = document.createElement("span");
    s.className = "burst-star";
    s.style.left = `${x - 3}px`;
    s.style.top = `${y - 3}px`;
    if (i % 3 === 0) s.style.background = "#FF4646";
    if (i % 3 === 1) s.style.background = "#7C83FF";
    document.body.appendChild(s);
    const a = Math.random() * Math.PI * 2;
    const d = 60 + Math.random() * 110;
    gsap.to(s, {
      x: Math.cos(a) * d,
      y: Math.sin(a) * d,
      scale: 0.2 + Math.random() * 0.8,
      autoAlpha: 0,
      duration: 0.9 + Math.random() * 0.6,
      ease: "expo.out",
      onComplete: () => s.remove(),
    });
  }
}

/** The last chapter: one big line, an orb that drifts after the cursor, and every way to reach Brooke. */
export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const orb = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = root.current;
    const o = orb.current;
    if (!el || !o) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // A soft spring: the orb trails the pointer and settles with a slight overshoot.
    const toX = gsap.quickTo(o, "x", { duration: 1.1, ease: "elastic.out(1, 0.6)" });
    const toY = gsap.quickTo(o, "y", { duration: 1.1, ease: "elastic.out(1, 0.6)" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      toX(e.clientX - r.left - r.width / 2);
      toY(e.clientY - r.top - r.height / 2);
    };
    const leave = () => {
      toX(0);
      toY(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const copy = async (e: React.MouseEvent) => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) burst(e.clientX, e.clientY);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section
      ref={root}
      id="contact"
      className="relative flex min-h-svh flex-col items-center justify-center gap-12 overflow-hidden bg-space px-6 py-32 text-center md:px-8"
      aria-labelledby="contact-title"
    >
      <div
        ref={orb}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -ml-[min(22vw,180px)] -mt-[min(22vw,180px)] size-[min(44vw,360px)] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,140,140,0.9),rgba(255,70,70,0.55)_35%,rgba(124,131,255,0.25)_65%,transparent_72%)] opacity-70 blur-2xl"
      />
      <p className="relative font-mono text-xs uppercase text-muted">04 · Contact</p>
      <h2 id="contact-title" className="relative font-display text-[clamp(4.5rem,15vw,14rem)] uppercase leading-[0.85]">
        Get in <span className="name-outline">touch</span>
      </h2>
      <p className="relative max-w-lg text-lg font-light leading-relaxed text-ink/85">
        Internships, a project, or a question about anything on this page. I read everything.
      </p>
      <div className="relative flex flex-wrap items-center justify-center gap-4">
        <Magnetic>
          <button
            type="button"
            onClick={copy}
            className="rounded-full border border-white/15 bg-white/[0.06] px-7 py-4 font-mono text-sm text-ink backdrop-blur-lg transition-colors hover:border-conflict"
          >
            {copied ? "Copied ✦" : EMAIL}
          </button>
        </Magnetic>
        <Magnetic>
          <a
            href="/cv.pdf"
            download="BrookeGreeman_CV.pdf"
            className="block rounded-full bg-conflict px-7 py-4 font-mono text-sm uppercase text-space transition-colors hover:bg-ink"
          >
            Download CV ↓
          </a>
        </Magnetic>
      </div>
      <span aria-live="polite" className="sr-only">
        {copied ? "Email address copied" : ""}
      </span>
      <div className="relative flex gap-8 font-mono text-xs uppercase text-muted">
        <a className="py-3 transition-colors hover:text-ink" href="https://github.com/Jesse-97" target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
        <a className="py-3 transition-colors hover:text-ink" href="https://www.linkedin.com/in/brooke-greeman/" target="_blank" rel="noreferrer">
          LinkedIn ↗
        </a>
        <a className="py-3 transition-colors hover:text-ink" href={`mailto:${EMAIL}`}>
          Email ↗
        </a>
      </div>
    </section>
  );
}
