"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { loadFeatured, useSite, type Featured } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

const fmt = (v: number | null | undefined, digits = 0) =>
  v === null || v === undefined ? "n/a" : v.toLocaleString("en-US", { maximumFractionDigits: digits });

/** The model's 18 inputs for the featured merge, grouped the way a person reads them. */
function rows(f: Featured["features"]) {
  return {
    sides: [
      ["Files changed", fmt(f.files_changed_1), fmt(f.files_changed_2)],
      ["Lines added", fmt(f.lines_added_1), fmt(f.lines_added_2)],
      ["Lines deleted", fmt(f.lines_deleted_1), fmt(f.lines_deleted_2)],
      ["Commits", fmt(f.commits_1), fmt(f.commits_2)],
      ["Authors", fmt(f.authors_1), fmt(f.authors_2)],
    ],
    shared: [
      ["Days since the branches split", fmt(f.days_since_divergence, 1)],
      ["Files both sides touched", fmt(f.n_overlap_files)],
      ["Folders both sides touched", fmt(f.n_overlap_dirs)],
      ["Edits that overlap line for line", fmt(f.n_overlapping_hunks)],
      ["Closest pair of edits, in lines", fmt(f.min_hunk_distance)],
      ["Most past conflicts on one of these files", fmt(f.hist_max_past_conflicts)],
      ["Past conflicts on these files, total", fmt(f.hist_sum_past_conflicts)],
      ["Highest past conflict rate", `${fmt((f.hist_max_conflict_rate ?? 0) * 100)}%`],
    ],
  };
}

type Phase = 0 | 1 | 2 | 3;

/**
 * Chapters 2 and 3. A tall section with a sticky stage: scrolling flies the camera into one real
 * conflicted merge, draws its two branches, and fills in every number the model saw.
 */
export default function DiveChapter() {
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const featured = useSite((s) => s.featured);
  const setFeatured = useSite((s) => s.setFeatured);
  const setDive = useSite((s) => s.setDive);
  const [phase, setPhase] = useState<Phase>(0);

  useEffect(() => {
    if (!featured) loadFeatured().then(setFeatured).catch((e) => console.error("[dive]", e));
  }, [featured, setFeatured]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        setDive(p);
        setPhase(p < 0.05 ? 0 : p < 0.42 ? 1 : p < 0.8 ? 2 : 3);
      },
      onLeaveBack: () => setDive(0),
    });
    return () => st.kill();
  }, [setDive]);

  // Type the numbers in with a scramble the first time the panel opens.
  const typed = useRef(false);
  useEffect(() => {
    if (phase < 2 || typed.current || !panel.current) return;
    typed.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    panel.current.querySelectorAll<HTMLElement>("[data-scramble]").forEach((node, i) => {
      gsap.to(node, {
        duration: 0.9,
        delay: Math.min(i * 0.04, 0.6),
        scrambleText: { text: node.dataset.scramble ?? "", chars: "0123456789", speed: 0.6 },
      });
    });
  }, [phase]);

  const r = featured ? rows(featured.features) : null;

  return (
    <section ref={root} id="dive" className="relative h-[420vh]" aria-label="One merge, up close">
      <div className="sticky top-0 flex h-svh flex-col justify-between px-6 py-6 md:px-8">
        {/* Phase 1: the flight in. */}
        <div
          className={`max-w-md transition-all duration-700 ease-[var(--ease-expo)] ${phase === 1 ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"}`}
        >
          <p className="font-mono text-xs uppercase text-muted">GitRisk · Dive</p>
          <p className="mt-3 text-2xl font-light leading-snug md:text-3xl">
            One of the <span className="text-conflict">345</span> merges that broke. Let&apos;s look inside it.
          </p>
        </div>

        {/* Phases 2 and 3: the merge itself. */}
        <div
          ref={panel}
          className={`mt-auto w-full max-w-[34rem] border border-hairline bg-space/75 p-5 backdrop-blur-md transition-all duration-700 ease-[var(--ease-expo)] md:mb-0 md:mt-0 md:self-start ${phase >= 2 ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
        >
          {featured && r && (
            <>
              <p className="font-mono text-xs uppercase text-muted">
                GitRisk · One merge · {featured.sha} · {featured.date}
              </p>
              <p className="mt-2 font-mono text-sm text-ink">{featured.subject}</p>
              <p className="mt-4 text-lg font-light leading-snug">
                The main line moved <span className="text-ink">{fmt(featured.features.commits_1)} commits</span>. The
                topic branch changed <span className="text-clean">{fmt(featured.features.files_changed_2)} files</span>.
                They still collided.
              </p>

              <table className="mt-5 hidden w-full font-mono text-[0.6875rem] uppercase md:table">
                <thead className="text-muted">
                  <tr>
                    <th className="pb-2 text-left font-normal">Each side</th>
                    <th className="pb-2 text-right font-normal">Main</th>
                    <th className="pb-2 text-right font-normal text-clean">Topic</th>
                  </tr>
                </thead>
                <tbody>
                  {r.sides.map(([k, a, b]) => (
                    <tr key={k} className="border-t border-hairline">
                      <td className="py-1.5 text-muted">{k}</td>
                      <td className="py-1.5 text-right tabular-nums" data-scramble={a}>
                        {a}
                      </td>
                      <td className="py-1.5 text-right tabular-nums text-clean" data-scramble={b}>
                        {b}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <dl className="mt-4 hidden grid-cols-[1fr_auto] md:grid gap-x-4 font-mono text-[0.6875rem] uppercase">
                {r.shared.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="border-t border-hairline py-1.5 text-muted">{k}</dt>
                    <dd className="border-t border-hairline py-1.5 text-right tabular-nums" data-scramble={v}>
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>

              <div
                className={`mt-5 flex flex-wrap items-baseline justify-between gap-2 border-t border-conflict/60 pt-4 transition-opacity duration-700 ${phase === 3 ? "opacity-100" : "opacity-0"}`}
              >
                <span className="font-mono text-xs uppercase text-muted">
                  Model score <span className="text-ink">{featured.risk.toFixed(4)}</span>
                </span>
                <span className="font-mono text-xs uppercase text-conflict">
                  Conflict in {featured.conflictedFiles.join(", ")}
                </span>
              </div>
              <p
                className={`mt-2 font-mono text-[0.625rem] uppercase leading-relaxed text-muted/70 transition-opacity duration-700 ${phase === 3 ? "opacity-100" : "opacity-0"}`}
              >
                This merge was in the training data, so its score is not a test. On merges it never saw, GitRisk
                reaches 0.866 PR-AUC.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
