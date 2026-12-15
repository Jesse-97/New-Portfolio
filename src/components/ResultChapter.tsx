"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useSite } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

/** Test-set PR-AUC from GitRisk's README: the newest 600 merges of git/git, 11% conflicted. */
const MODELS = [
  { name: "Same files touched (rule)", v: 0.162 },
  { name: "Logistic regression", v: 0.378 },
  { name: "GitRisk early warning", v: 0.395 },
  { name: "Overlapping edits (rule)", v: 0.6 },
  { name: "GitRisk full model", v: 0.866, me: true },
];
const BASE_RATE = 0.11;
const R = 190; // radius of a perfect 1.0 score, in SVG units

/** A real run of `gitrisk radar` on pallets/flask, recorded 2026-12-15. Width trimmed, nothing else changed. */
// `m` is the same row laid out for narrow screens, where the wide table would wrap or scroll sideways.
const RUN: { t: string; m?: string; tone?: "dim" | "red" | "amber" | "ink" | "head" }[] = [
  { t: "$ pipx install git+https://github.com/Jesse-97/GitRisk", tone: "dim" },
  { t: "$ cd flask && gitrisk radar", tone: "ink" },
  { t: "gitrisk 0.2.0  flask", tone: "head" },
  { t: "Index      Indexed 398 merges from origin/main: 129 conflicts, 1336 PR merges skipped" },
  { t: "Base       main" },
  { t: "Branch radar", tone: "head" },
  { t: "1 conflict now · 1 at risk · 0 OK · 1 nothing to merge" },
  { t: " Branch                     Status         Risk   Ahead   Behind   Conflicting files", m: "", tone: "dim" },
  { t: " origin/workflow            Conflict now   0.87       1      175   .github/workflows/tests.yaml", m: "origin/workflow\n  Conflict now · risk 0.87\n  1 ahead · 175 behind\n  .github/workflows/tests.yaml", tone: "red" },
  { t: " origin/automatic-options   At risk        0.55       1       12   -", m: "origin/automatic-options\n  At risk · risk 0.55\n  1 ahead · 12 behind", tone: "amber" },
  { t: "Nothing to merge: origin/stable", tone: "dim" },
  { t: "Risk = early-warning model score (0-1). Conflict now = exact git merge-tree dry run.", tone: "dim" },
];
const TONE = {
  dim: "text-muted/70",
  red: "text-conflict",
  amber: "text-[#FFB547]",
  ink: "text-ink",
  head: "text-clean",
} as const;

/**
 * The end of the GitRisk deep dive. The score lands as one big number with every baseline drawn as an orbit
 * around it, then a recorded terminal run shows the tool doing its job on a repo it was never trained on.
 */
export default function ResultChapter() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Hand the stage over: the merge close-up fades back as these chapters scroll in.
    const fade = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "top 35%",
      onUpdate: (st) => useSite.getState().setOutro(st.progress),
      onLeaveBack: () => useSite.getState().setOutro(0),
    });
    const ctx = gsap.context(() => {
      const rings = gsap.utils.toArray<SVGCircleElement>(".ring");
      rings.forEach((c) => {
        const len = c.getTotalLength();
        gsap.set(c, { strokeDasharray: len, strokeDashoffset: reduce ? 0 : len });
      });
      if (reduce) return;

      gsap
        .timeline({ scrollTrigger: { trigger: ".result", start: "top 70%", end: "center center", scrub: 1 } })
        .to(rings, { strokeDashoffset: 0, ease: "none", stagger: 0.25, duration: 1 }, 0)
        .from(".legend li", { autoAlpha: 0, x: 16, ease: "none", stagger: 0.25, duration: 0.6 }, 0.3);

      ScrollTrigger.create({
        trigger: ".score",
        start: "top 75%",
        once: true,
        onEnter: () =>
          gsap.to(".score", {
            duration: 1.6,
            ease: "none",
            scrambleText: { text: "0.866", chars: "0123456789", revealDelay: 0.5, speed: 0.6 },
          }),
      });

      gsap.from(".term-line", {
        autoAlpha: 0,
        y: 6,
        duration: 0.25,
        stagger: 0.14,
        ease: "power2.out",
        scrollTrigger: { trigger: ".terminal", start: "top 70%", once: true },
      });
    }, el);
    return () => {
      fade.kill();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} className="relative bg-gradient-to-b from-transparent via-space/80 to-space">
      <section className="result grid min-h-svh items-center gap-16 px-6 py-32 md:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20" aria-labelledby="result-title">
        <div>
          <p className="font-mono text-xs uppercase text-muted">GitRisk · The result</p>
          <h3 id="result-title" className="sr-only">
            PR-AUC 0.866 on unseen merges
          </h3>
          <p className="score mt-6 font-display text-[clamp(6rem,20vw,15rem)] leading-[0.8] text-conflict" aria-hidden="true">
            0.866
          </p>
          <p className="mt-10 max-w-md text-lg font-light leading-relaxed text-ink/85">
            PR-AUC on the newest 600 merges of git/git, which the model never saw in training. Only 11% of them
            conflicted, so blind guessing scores about 0.11.
          </p>
        </div>

        <div className="flex flex-col items-center gap-12 xl:flex-row xl:items-center xl:gap-16">
          <svg viewBox="-210 -210 420 420" className="w-full max-w-[380px] shrink-0 overflow-visible" role="img" aria-label="Each model's PR-AUC drawn as an orbit; bigger is better">
            <circle r={BASE_RATE * R} fill="none" stroke="#A0A0A0" strokeOpacity={0.5} strokeDasharray="2 5" />
            {MODELS.map((m) => (
              <circle
                key={m.name}
                className="ring"
                r={m.v * R}
                fill="none"
                transform="rotate(-90)"
                stroke={m.me ? "#FF4646" : "#7C83FF"}
                strokeOpacity={m.me ? 1 : 0.45}
                strokeWidth={m.me ? 2.5 : 1.2}
                style={m.me ? { filter: "drop-shadow(0 0 6px rgba(255,70,70,0.8))" } : undefined}
              />
            ))}
            <g>
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite" />
              <circle cx={0.866 * R} cy={0} r={5} fill="#EDEDED" style={{ filter: "drop-shadow(0 0 8px #FF4646)" }} />
            </g>
            <circle r={3} fill="#EDEDED" />
          </svg>
          <ol className="legend grid w-full max-w-sm gap-3 font-mono text-xs uppercase">
            {[...MODELS].reverse().map((m) => (
              <li key={m.name} className={`flex justify-between gap-6 border-b border-hairline pb-3 ${m.me ? "text-conflict" : "text-muted"}`}>
                <span>{m.name}</span>
                <span className={m.me ? "" : "text-ink/80"}>{m.v.toFixed(3)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-6 text-muted/70">
              <span>Blind guess (base rate)</span>
              <span>≈ {BASE_RATE.toFixed(2)}</span>
            </li>
          </ol>
        </div>
      </section>

      <section className="flex min-h-svh flex-col justify-center gap-8 px-6 py-32 md:px-8" aria-labelledby="radar-title">
        <p className="font-mono text-xs uppercase text-muted">GitRisk · In use</p>
        <h3 id="radar-title" className="max-w-3xl font-display text-5xl uppercase leading-none md:text-7xl">
          One command, <span className="name-outline">every branch</span>
        </h3>
        <p className="max-w-2xl text-lg font-light leading-snug text-ink/85">
          The model ships as a CLI. Point it at any repo and it learns that repo&rsquo;s own conflict history, then
          ranks every open branch by how likely it is to break the next merge.
        </p>

        <div className="terminal w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-lg">
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
            <span className="size-2.5 rounded-full bg-conflict/80" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="ml-3 font-mono text-[11px] uppercase text-muted">~/flask · zsh</span>
          </div>
          <pre className="whitespace-pre-wrap break-words p-6 font-mono lg:whitespace-pre md:p-8 text-[11px] leading-relaxed text-ink/85 md:text-[13px]">
            {RUN.map((l, i) => (
              <span key={i} className={`term-line block ${l.tone ? TONE[l.tone] : ""} ${l.tone === "head" ? "mt-3 first:mt-0" : ""} ${l.m !== undefined ? "mt-2 lg:mt-0" : ""}`}>
                {l.m === undefined ? (
                  l.t
                ) : (
                  <>
                    <span className="hidden lg:inline">{l.t}</span>
                    {l.m && <span className="lg:hidden">{l.m}</span>}
                  </>
                )}
              </span>
            ))}
          </pre>
        </div>
        <p className="font-mono text-[11px] uppercase text-muted">
          Real output, recorded 15 Dec 2026 on pallets/flask, a repo the model was never trained on<span className="lg:hidden"> (table rows stacked to fit your screen)</span>.{" "}
          <a href="https://github.com/Jesse-97/GitRisk" target="_blank" rel="noreferrer" className="text-ink underline-offset-4 hover:underline">
            Code ↗
          </a>
        </p>
      </section>
    </div>
  );
}
