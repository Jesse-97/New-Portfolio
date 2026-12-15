"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Skill tags on three orbits, drawn in the GitRisk result style: thin violet rings, one glowing red outer ring
 * with a planet on it. The rings draw themselves as the section scrolls in, then the tags arrive ring by ring.
 * Each ring of tags turns at its own speed and the tags counter-turn to stay upright.
 */
const ORBITS = [
  { r: 26, dur: 38, tags: ["Python", "SQL", "C++", "Java"] },
  { r: 38, dur: 54, tags: ["LightGBM", "scikit-learn", "Pandas", "FAISS", "BGE"] },
  { r: 50, dur: 72, tags: ["RAG", "FastAPI", "React", "MongoDB", "Streamlit", "Ollama"] },
];

export default function About() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const rings = gsap.utils.toArray<SVGCircleElement>(".skill-ring");
      rings.forEach((c) => {
        const len = c.getTotalLength();
        gsap.set(c, { strokeDasharray: len, strokeDashoffset: reduce ? 0 : len });
      });
      if (reduce) return;
      gsap
        .timeline({ scrollTrigger: { trigger: ".skill-map", start: "top 85%", end: "center 55%", scrub: 1 } })
        .from(".skill-core", { scale: 0, autoAlpha: 0, ease: "none", duration: 0.4 }, 0)
        .to(rings, { strokeDashoffset: 0, ease: "none", stagger: 0.3, duration: 1 }, 0.1)
        .from(".skill-planet", { autoAlpha: 0, ease: "none", duration: 0.3 }, 1.3)
        .from(".orbit-band", { autoAlpha: 0, scale: 0.85, ease: "none", stagger: 0.3, duration: 0.6 }, 0.5);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="about" className="relative grid overflow-x-clip min-h-svh items-center gap-16 bg-space px-6 py-32 md:px-8 lg:grid-cols-2 lg:gap-20" aria-labelledby="about-title">
      <div>
        <p className="font-mono text-xs uppercase text-muted">03 · About</p>
        <h2 id="about-title" className="mt-4 flex flex-col gap-3 font-display text-6xl uppercase leading-none md:gap-4 md:text-8xl" aria-label="Hey, I'm Brooke">
          <span aria-hidden="true">Hey, I&rsquo;m</span>
          <span className="name-outline" aria-hidden="true">
            {"Brooke".split("").map((c, i) => (
              <span key={i} className="char inline-block">
                {c}
              </span>
            ))}
          </span>
        </h2>
        <div className="mt-10 max-w-xl space-y-5 text-lg font-light leading-relaxed text-ink/85">
          <p>
            I&rsquo;m a third-year Computer Science (AI &amp; ML) student at VIT Chennai. I build models that leave the
            notebook: trained on real data, tested honestly, and shipped as tools people can actually run.
          </p>
          <p>
            This summer I interned at Profinch, tuning the retrieval layer of an internal RAG platform. Outside of work,
            I enjoy sports, photography, drawing and travelling.
          </p>
        </div>
      </div>

      <div className="skill-map relative mx-auto aspect-square w-[78%] max-w-[480px] lg:w-[85%]" aria-label="Skills">
        <svg viewBox="-55 -55 110 110" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
          <circle r={12} fill="none" stroke="#A0A0A0" strokeOpacity={0.5} strokeWidth={0.3} strokeDasharray="0.6 1.6" />
          {ORBITS.map((o, i) => {
            const outer = i === ORBITS.length - 1;
            return (
              <circle
                key={o.r}
                className="skill-ring"
                r={o.r}
                fill="none"
                transform="rotate(-90)"
                stroke={outer ? "#FF4646" : "#7C83FF"}
                strokeOpacity={outer ? 1 : 0.45}
                strokeWidth={outer ? 0.6 : 0.3}
                style={outer ? { filter: "drop-shadow(0 0 1.5px rgba(255,70,70,0.8))" } : undefined}
              />
            );
          })}
          <g className="skill-planet">
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="24s" repeatCount="indefinite" />
            <circle cx={50} cy={0} r={1.3} fill="#EDEDED" style={{ filter: "drop-shadow(0 0 2px #FF4646)" }} />
          </g>
          <circle className="skill-core" r={1.6} fill="#FF4646" style={{ filter: "drop-shadow(0 0 3px rgba(255,70,70,0.9))" }} />
        </svg>
        {ORBITS.map((o) => (
          <div
            key={o.r}
            className="orbit-band absolute"
            style={{ left: `${50 - o.r * (100 / 110)}%`, top: `${50 - o.r * (100 / 110)}%`, width: `${o.r * 2 * (100 / 110)}%`, height: `${o.r * 2 * (100 / 110)}%` }}
          >
            <div className="orbit absolute inset-0" style={{ animationDuration: `${o.dur}s` }}>
              {o.tags.map((t, i) => {
                const a = (i / o.tags.length) * Math.PI * 2 + o.r;
                return (
                  <span
                    key={t}
                    className="orbit-tag absolute whitespace-nowrap rounded-full border border-white/10 bg-space/80 px-3 py-1.5 font-mono text-[11px] uppercase text-ink/85"
                    style={{
                      left: `${50 + 50 * Math.sin(a)}%`,
                      top: `${50 - 50 * Math.cos(a)}%`,
                      translate: "-50% -50%",
                      animationDuration: `${o.dur}s`,
                    }}
                  >
                    {t}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
