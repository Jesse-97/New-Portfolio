"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSite } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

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
 * The end of the GitRisk deep dive: a recorded terminal run shows the tool doing its job on a repo it was
 * never trained on, while the merge close-up fades back behind it.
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
      end: "top top",
      onUpdate: (st) => useSite.getState().setOutro(st.progress),
      onLeaveBack: () => useSite.getState().setOutro(0),
    });
    const ctx = gsap.context(() => {
      if (reduce) return;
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
    <div ref={root} className="relative bg-gradient-to-b from-space/30 via-space/55 to-space">

      <section className="flex min-h-svh flex-col justify-center gap-8 px-6 py-32 md:px-8" aria-labelledby="radar-title">
        <p className="font-mono text-xs uppercase text-muted">GitRisk · In use</p>
        <h3 id="radar-title" className="max-w-3xl font-display text-5xl uppercase leading-none md:text-7xl">
          One command, <span className="name-outline">every branch</span>
        </h3>
        <p className="max-w-2xl text-lg font-light leading-snug text-ink/85">
          The model ships as a CLI. Point it at any repo and it learns that repo&rsquo;s own conflict history, then
          ranks every open branch by how likely it is to break the next merge.
        </p>

        <div className="terminal w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-space/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-lg">
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
            <span className="size-2.5 rounded-full bg-conflict/80" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="ml-3 font-mono text-[0.6875rem] uppercase text-muted">~/flask · zsh</span>
          </div>
          <pre className="whitespace-pre-wrap break-words p-6 font-mono lg:whitespace-pre md:p-8 text-[0.6875rem] leading-relaxed text-ink/85 md:text-[0.8125rem]">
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
        <p className="font-mono text-[0.6875rem] uppercase text-muted">
          Real output, recorded 15 Dec 2026 on pallets/flask, a repo the model was never trained on.{" "}
          <a href="https://github.com/Jesse-97/GitRisk" target="_blank" rel="noreferrer" className="text-ink underline-offset-4 hover:underline">
            Code ↗
          </a>
        </p>
      </section>
    </div>
  );
}
