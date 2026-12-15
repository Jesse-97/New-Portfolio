"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PROJECTS, type Project } from "@/content/projects";
import { flyIntoGitRisk } from "@/lib/showcase";
import Magnetic from "./Magnetic";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function Visual({ p }: { p: Project }) {
  if (p.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized WebP
      <img
        src={p.image.src}
        alt={p.image.alt}
        loading="lazy"
        className={`h-full w-full object-cover object-top transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04] ${p.image.tone === "chart" ? "hue-rotate-[-28deg] saturate-150" : ""}`}
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden">
      <span
        className={`font-display text-[clamp(3rem,7vw,6.5rem)] uppercase leading-none transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.06] ${p.showcase ? "text-conflict" : "name-outline"}`}
      >
        {p.poster ?? p.name}
      </span>
    </div>
  );
}

function Card({ p, i }: { p: Project; i: number }) {
  return (
    <article className="project-card group flex w-full shrink-0 flex-col border border-hairline bg-space/80 backdrop-blur-md md:h-[72svh] md:w-[min(34rem,38vw)]">
      <header className="flex items-baseline justify-between px-5 pt-5 font-mono text-xs uppercase text-muted">
        <span>
          {String(i + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
        </span>
        {p.showcase && <span className="text-conflict">● Featured</span>}
      </header>
      <h3 className="px-5 pt-2 font-display text-5xl uppercase leading-none text-ink md:text-6xl">{p.name}</h3>
      <p className="px-5 pt-3 text-lg font-light leading-snug text-ink/90">{p.line}</p>

      <div className="relative mx-5 mt-5 aspect-[16/9] overflow-hidden border border-hairline bg-black md:aspect-auto md:min-h-0 md:flex-1">
        <Visual p={p} />
      </div>

      <div className="flex items-end justify-between gap-4 px-5 pt-5">
        <div>
          <p className="font-display text-4xl leading-none text-ink">{p.metric.value}</p>
          <p className="mt-1 max-w-[18rem] font-mono text-[11px] uppercase leading-relaxed text-muted">{p.metric.label}</p>
        </div>
      </div>

      <ul className="flex flex-wrap gap-1.5 px-5 pt-4" aria-label="Built with">
        {p.stack.map((s) => (
          <li key={s} className="border border-hairline px-2 py-1 font-mono text-[10px] uppercase text-muted">
            {s}
          </li>
        ))}
      </ul>

      <footer className="mt-auto flex flex-wrap items-center gap-1 px-3 pb-3 pt-4 font-mono text-xs uppercase">
        {p.showcase && (
          <Magnetic>
            <button
              type="button"
              onClick={flyIntoGitRisk}
              className="block px-2 py-3 text-conflict transition-colors hover:text-ink"
            >
              [ Fly into one merge ]
            </button>
          </Magnetic>
        )}
        {p.links.map((l) => (
          <Magnetic key={l.label}>
            <a href={l.href} target="_blank" rel="noreferrer" className="block px-2 py-3 text-muted transition-colors hover:text-ink">
              [ {l.label} ↗ ]
            </a>
          </Magnetic>
        ))}
      </footer>
    </article>
  );
}

/**
 * Chapter 01. On wide screens the section pins and vertical scroll slides the cards sideways;
 * on phones they stack.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const t = track.current;
        if (!t) return;
        const distance = () => t.scrollWidth - window.innerWidth;
        gsap.to(t, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".project-card").forEach((card) => {
          gsap.from(card, {
            autoAlpha: 0,
            y: 40,
            duration: 0.9,
            ease: "expo.out",
            scrollTrigger: { trigger: card, start: "top 85%", horizontal: false, once: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className="relative flex min-h-svh flex-col justify-center gap-8 overflow-hidden py-20 md:py-0">
      <div className="flex flex-wrap items-end justify-between gap-4 px-6 md:px-8">
        <div>
          <p className="font-mono text-xs uppercase text-muted">01 · Work</p>
          <h2 className="mt-2 font-display text-5xl uppercase leading-none md:text-7xl">Six things I built</h2>
        </div>
        <p className="hidden font-mono text-xs uppercase text-muted md:block">Keep scrolling →</p>
      </div>
      <div ref={track} className="flex flex-col gap-6 px-6 md:w-max md:flex-row md:px-8">
        {PROJECTS.map((p, i) => (
          <Card key={p.slug} p={p} i={i} />
        ))}
        <div className="hidden w-[10vw] shrink-0 md:block" aria-hidden="true" />
      </div>
    </section>
  );
}
