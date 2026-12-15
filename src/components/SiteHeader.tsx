"use client";

import { useEffect, useRef, useState } from "react";

const LINKS = [
  { href: "#work", label: "Projects" },
  { href: "#gitrisk", label: "GitRisk" },
  { href: "#about", label: "About me" },
  { href: "#contact", label: "Get in touch" },
];
const SECTIONS = [
  { id: "work", label: "Projects" },
  { id: "gitrisk", label: "Deep dive" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

/**
 * Once the hero is gone: a slim header that slides in whenever you scroll up (and out when you scroll down),
 * and a small counter in the corner that says which chapter you are in.
 */
export default function SiteHeader() {
  const bar = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let lastY = window.scrollY;
    let shown = false;
    let ticking = false;
    const set = (v: boolean) => {
      if (v === shown) return;
      shown = v;
      el.dataset.shown = v ? "true" : "false";
      el.inert = !v;
    };
    set(false);
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const pastHero = y > window.innerHeight * 0.9;
      if (!pastHero) set(false);
      else if (y < lastY - 4) set(true);
      else if (y > lastY + 4) set(false);
      lastY = y;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // The chapter whose band crosses the middle of the screen is the current one.
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(SECTIONS.findIndex((s) => s.id === e.target.id));
          else if (e.target.id === "work" && e.boundingClientRect.top > 0) setCurrent(-1);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((s) => io.observe(s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <>
      <header
        ref={bar}
        className="site-header fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 border-b border-white/[0.06] bg-space/75 px-6 py-3 font-mono text-[0.6875rem] uppercase text-muted backdrop-blur-md md:px-8"
      >
        <a href="#top" className="py-2 text-ink transition-colors hover:text-conflict" aria-label="Back to the top">
          BG ✦
        </a>
        <nav aria-label="Sections" className="flex flex-wrap justify-end gap-x-1">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="whitespace-nowrap px-2 py-2 transition-colors hover:text-ink md:px-3">
              [ {l.label} ]
            </a>
          ))}
        </nav>
      </header>
      <p
        aria-hidden="true"
        className="pointer-events-none fixed bottom-5 right-6 z-30 font-mono text-[0.6875rem] uppercase text-muted transition-opacity duration-500 md:right-8"
        style={{ opacity: current >= 0 ? 1 : 0 }}
      >
        <span className="text-ink">{String(Math.max(current, 0) + 1).padStart(2, "0")}</span> / {String(SECTIONS.length).padStart(2, "0")}
        <span className="hidden md:inline"> · {SECTIONS[Math.max(current, 0)].label}</span>
      </p>
    </>
  );
}
