"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS, type Project } from "@/content/projects";
import { flyIntoGitRisk } from "@/lib/showcase";
import { useSite } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

export type CardStyle = "hud" | "editorial" | "glass" | "poster";

const N = PROJECTS.length;
const STEP = 360 / N;
const AUTO = 7; // degrees per second

function Visual({ p, className = "" }: { p: Project; className?: string }) {
  if (p.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized WebP
      <img
        src={p.image.src}
        alt={p.image.alt}
        draggable={false}
        className={`h-full w-full object-cover object-top ${p.image.tone === "chart" ? "hue-rotate-[-28deg] saturate-150" : ""} ${className}`}
      />
    );
  }
  return (
    <div className={`flex h-full w-full items-center justify-center bg-black ${className}`}>
      <span className={`font-display text-6xl uppercase leading-none ${p.showcase ? "text-conflict" : "name-outline"}`}>
        {p.poster ?? p.name}
      </span>
    </div>
  );
}

function Links({ p, tone }: { p: Project; tone: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 font-mono text-[0.6875rem] uppercase ${tone}`}>
      {p.showcase && (
        <button type="button" onClick={flyIntoGitRisk} className="py-2 text-conflict transition-colors hover:text-ink">
          Fly into one merge →
        </button>
      )}
      {p.links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="py-2 transition-colors hover:text-ink">
          {l.label} ↗
        </a>
      ))}
    </div>
  );
}

/** One project, drawn in whichever of the four candidate styles is selected. */
function Card({ p, i, style }: { p: Project; i: number; style: CardStyle }) {
  const num = `${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
  const stack = p.stack.slice(0, 4);

  if (style === "editorial") {
    return (
      <article className="flex h-full flex-col bg-[#0d0d0d] p-6">
        <p className="font-mono text-[0.6875rem] uppercase text-muted">{num}</p>
        <h3 className="mt-3 font-serif text-5xl italic leading-[0.95] text-ink">{p.name}</h3>
        <p className="mt-3 text-[0.9375rem] font-light leading-relaxed text-ink/80">{p.line}</p>
        <div className="mt-5 aspect-[16/10] overflow-hidden">
          <Visual p={p} />
        </div>
        <div className="mt-5 flex items-baseline gap-3 border-t border-ink/15 pt-4">
          <span className="font-serif text-4xl text-conflict">{p.metric.value}</span>
          <span className="text-xs leading-snug text-muted">{p.metric.label}</span>
        </div>
        <p className="mt-3 text-xs italic text-muted">{stack.join(" · ")}</p>
        <div className="mt-auto pt-3">
          <Links p={p} tone="text-muted" />
        </div>
      </article>
    );
  }

  if (style === "glass") {
    return (
      <article className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.012] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] max-md:bg-[#101010]/85 md:backdrop-blur-lg">
        <span className="pointer-events-none absolute -right-16 -top-16 hidden size-48 rounded-full bg-conflict/25 blur-3xl md:block" />
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-[0.6875rem] text-muted">{num}</span>
          {p.showcase && <span className="rounded-full bg-conflict/15 px-2.5 py-1 text-[0.6875rem] text-conflict">Featured</span>}
        </div>
        <h3 className="mt-4 text-3xl font-semibold tracking-tight text-ink">{p.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">{p.line}</p>
        <div className="mt-4 aspect-[16/10] overflow-hidden rounded-2xl border border-white/10">
          <Visual p={p} />
        </div>
        <p className="mt-4 text-3xl font-semibold tracking-tight text-ink">{p.metric.value}</p>
        <p className="text-xs text-muted">{p.metric.label}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {stack.map((s) => (
            <li key={s} className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[0.6875rem] text-ink/80">
              {s}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-3">
          <Links p={p} tone="text-ink/70" />
        </div>
      </article>
    );
  }

  if (style === "poster") {
    return (
      <article className="relative flex h-full flex-col justify-end overflow-hidden border border-hairline bg-black">
        <div className="absolute inset-0 opacity-70">
          <Visual p={p} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
        <div className="relative p-5">
          <p className="font-mono text-[0.6875rem] uppercase text-conflict">{num}</p>
          <h3 className="mt-1 font-display text-[4.2rem] uppercase leading-[0.85] text-ink">{p.name}</h3>
          <p className="mt-3 text-sm leading-snug text-ink/85">{p.line}</p>
          <p className="mt-3 font-mono text-[0.6875rem] uppercase text-muted">
            <span className="text-ink">{p.metric.value}</span> · {p.metric.label}
          </p>
          <div className="mt-2">
            <Links p={p} tone="text-muted" />
          </div>
        </div>
      </article>
    );
  }

  // A · HUD: the site's own voice. Anton names, mono labels, hairlines.
  return (
    <article className="flex h-full flex-col border border-hairline bg-space/90 p-5">
      <div className="flex justify-between font-mono text-[0.6875rem] uppercase text-muted">
        <span>{num}</span>
        {p.showcase && <span className="text-conflict">● Featured</span>}
      </div>
      <h3 className="mt-2 font-display text-5xl uppercase leading-none text-ink">{p.name}</h3>
      <p className="mt-2 text-[0.9375rem] font-light leading-snug text-ink/85">{p.line}</p>
      <div className="mt-4 aspect-[16/10] overflow-hidden border border-hairline">
        <Visual p={p} />
      </div>
      <p className="mt-4 font-display text-4xl leading-none text-ink">{p.metric.value}</p>
      <p className="mt-1 font-mono text-[0.625rem] uppercase leading-relaxed text-muted">{p.metric.label}</p>
      <ul className="mt-3 flex flex-wrap gap-1">
        {stack.map((s) => (
          <li key={s} className="border border-hairline px-1.5 py-0.5 font-mono text-[0.625rem] uppercase text-muted">
            {s}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-2">
        <Links p={p} tone="text-muted" />
      </div>
    </article>
  );
}

/**
 * Chapter 01. A 3D ring of project cards that turns on its own, spins when dragged, and brings a card to the
 * front when it is clicked. Scrolling into the section also drives the camera's swing up over the galaxy.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const setProj = useSite((s) => s.setProj);
  const style: CardStyle = "glass"; // Brooke picked C · Glass (2026-12-15)
  const [front, setFront] = useState(0);
  const api = useRef<{ goTo: (i: number) => void }>({ goTo: () => {} });

  // Background transition: progress from the section entering the screen to its top reaching 15%.
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top bottom",
      end: "top 15%",
      onUpdate: (self) => setProj(self.progress),
      onLeaveBack: () => setProj(0),
      onLeave: () => setProj(1),
    });
    return () => st.kill();
  }, [setProj]);

  // The ring itself: one rAF loop owns the angle; drag, inertia, auto-turn and snapping all write to it.
  useEffect(() => {
    const st = stage.current;
    const rg = ring.current;
    if (!st || !rg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = Array.from(rg.querySelectorAll<HTMLElement>("[data-card]"));
    let rot = 0;
    let vel = reduce ? 0 : AUTO;
    let radius = 0;
    let dragging = false;
    let hovering = false;
    let hold = 0; // ms left before auto-turn resumes
    let lastX = 0;
    let lastT = 0;
    let moved = 0;
    let snap: gsap.core.Tween | null = null;
    let raf = 0;
    let prev = performance.now();
    let shownFront = -1;

    const layout = () => {
      const w = cards[0]?.offsetWidth ?? 360;
      radius = (w / 2 / Math.tan(Math.PI / N)) * 1.5;
      cards.forEach((c, i) => {
        c.style.transform = `rotateY(${i * STEP}deg) translateZ(${radius}px)`;
      });
    };
    const ro = new ResizeObserver(layout);
    ro.observe(st);
    layout();

    // Only spin while the ring is on screen, and only touch a card's style when its value really changes:
    // phones pay for every style write on every 3D layer.
    const shownOpacity = cards.map(() => -1);
    const shownHit = cards.map(() => false);
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => {
      const was = onScreen;
      onScreen = e.isIntersecting;
      if (onScreen && !was) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!onScreen) cancelAnimationFrame(raf);
    });
    io.observe(st);

    const frame = (now: number) => {
      const dt = Math.min(64, now - prev) / 1000;
      prev = now;
      if (!dragging && !snap) {
        if (hold > 0) hold -= dt * 1000;
        const target = reduce || hovering || hold > 0 ? 0 : AUTO;
        vel += (target - vel) * (1 - Math.exp(-dt * 2.2));
        rot += vel * dt;
      }
      rg.style.transform = `translateZ(${-radius}px) rotateX(-4deg) rotateY(${-rot}deg)`;
      let best = 0;
      let bestCos = -2;
      cards.forEach((c, i) => {
        const a = ((((i * STEP - rot) % 360) + 540) % 360) - 180;
        const cos = Math.cos((a * Math.PI) / 180);
        const op = Math.round(Math.pow(Math.max(0, cos), 3) * 100) / 100;
        if (op !== shownOpacity[i]) {
          shownOpacity[i] = op;
          c.style.opacity = String(op);
          c.style.visibility = op === 0 ? "hidden" : "visible";
        }
        const hit = Math.abs(a) < STEP / 2;
        if (hit !== shownHit[i]) {
          shownHit[i] = hit;
          c.style.pointerEvents = hit ? "auto" : "none";
        }
        if (cos > bestCos) {
          bestCos = cos;
          best = i;
        }
      });
      if (best !== shownFront) {
        shownFront = best;
        setFront(best);
      }
      if (onScreen) raf = requestAnimationFrame(frame);
    };

    const goTo = (i: number) => {
      // Take the short way round to card i.
      const target = i * STEP;
      const diff = ((((target - rot) % 360) + 540) % 360) - 180;
      const proxy = { r: rot };
      snap?.kill();
      vel = 0;
      hold = 4000;
      snap = gsap.to(proxy, {
        r: rot + diff,
        duration: reduce ? 0 : 0.9,
        ease: "expo.out",
        onUpdate: () => {
          rot = proxy.r;
        },
        onComplete: () => {
          snap = null;
        },
      });
    };
    api.current.goTo = goTo;

    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("a, button")) return;
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      lastT = performance.now();
      snap?.kill();
      snap = null;
      st.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const t = performance.now();
      const d = (-dx * 0.22);
      rot += d;
      moved += Math.abs(dx);
      vel = (d / Math.max(1, t - lastT)) * 1000;
      lastX = e.clientX;
      lastT = t;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      hold = 2500;
      if (moved < 6) {
        // A click, not a drag: bring the clicked card round to the front.
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-card]");
        if (el) goTo(Number(el.dataset.card));
      }
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovering = true;
    };
    const leave = () => (hovering = false);
    st.addEventListener("pointerdown", down);
    st.addEventListener("pointermove", move);
    st.addEventListener("pointerup", up);
    st.addEventListener("pointercancel", up);
    st.addEventListener("pointerenter", enter);
    st.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      snap?.kill();
      st.removeEventListener("pointerdown", down);
      st.removeEventListener("pointermove", move);
      st.removeEventListener("pointerup", up);
      st.removeEventListener("pointercancel", up);
      st.removeEventListener("pointerenter", enter);
      st.removeEventListener("pointerleave", leave);
    };
  }, []);

  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") api.current.goTo((front + 1) % N);
    if (e.key === "ArrowLeft") api.current.goTo((front - 1 + N) % N);
  };

  return (
    <section ref={root} id="work" className="relative flex min-h-svh flex-col justify-center gap-4 overflow-hidden py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 px-6 md:px-8">
        <div>
          <p className="font-mono text-xs uppercase text-muted">01 · Work</p>
          <h2 className="mt-2 font-display text-5xl uppercase leading-none md:text-7xl">What I&rsquo;ve built</h2>
        </div>
        <div className="flex items-center gap-1 font-mono text-xs uppercase text-muted">
          <button type="button" onClick={() => api.current.goTo((front - 1 + N) % N)} className="px-3 py-3 hover:text-ink" aria-label="Previous project">
            [ ← ]
          </button>
          <span className="tabular-nums text-ink">
            {String(front + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
          </span>
          <button type="button" onClick={() => api.current.goTo((front + 1) % N)} className="px-3 py-3 hover:text-ink" aria-label="Next project">
            [ → ]
          </button>
        </div>
      </div>

      <div
        ref={stage}
        tabIndex={0}
        onKeyDown={key}
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects. Drag, or use the arrow keys."
        className="relative h-[min(40rem,76svh)] cursor-grab touch-pan-y select-none outline-none [perspective:2200px] active:cursor-grabbing"
      >
        <div ref={ring} className="absolute left-1/2 top-1/2 will-change-transform [transform-style:preserve-3d]">
          {PROJECTS.map((p, i) => (
            <div
              key={p.slug}
              data-card={i}
              aria-hidden={i !== front}
              className="absolute left-[calc(var(--w)/-2)] top-[calc(var(--h)/-2)] h-[var(--h)] w-[var(--w)] [--h:min(37.5rem,72svh)] [--w:min(78vw,370px)] md:[--w:26.25rem] [backface-visibility:hidden]"
            >
              <Card p={p} i={i} style={style} />
            </div>
          ))}
        </div>
      </div>

    </section>
  );
}
