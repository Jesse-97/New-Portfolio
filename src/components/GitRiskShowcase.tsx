import DiveChapter from "./DiveChapter";
import ResultChapter from "./ResultChapter";

/** The GitRisk deep dive: an intro screen, then the scroll-driven flight into one real merge. */
export default function GitRiskShowcase() {
  return (
    <div id="gitrisk">
      <section className="flex min-h-svh flex-col justify-end gap-8 px-6 pb-16 md:px-8" aria-labelledby="gitrisk-title">
        <p className="font-mono text-xs uppercase text-muted">02 · Deep dive</p>
        <h2 id="gitrisk-title" className="font-display text-[clamp(4.5rem,16vw,15rem)] uppercase leading-[0.85]">
          Git<span className="name-outline">Risk</span>
        </h2>
        <p className="max-w-2xl text-2xl font-light leading-snug md:text-3xl">
          Every star behind this page is a real merge from git/git. I replayed 3,000 of them to see which ones broke,
          then trained a model to call it before the merge runs.
        </p>
        <dl className="grid max-w-3xl grid-cols-3 gap-6 font-mono text-xs uppercase text-muted">
          <div>
            <dt>Merges replayed</dt>
            <dd className="mt-1 font-display text-4xl text-ink md:text-5xl">3,000</dd>
          </div>
          <div>
            <dt>Signals per merge</dt>
            <dd className="mt-1 font-display text-4xl text-ink md:text-5xl">18</dd>
          </div>
          <div>
            <dt>PR-AUC, unseen merges</dt>
            <dd className="mt-1 font-display text-4xl text-conflict md:text-5xl">0.866</dd>
          </div>
        </dl>
        <p className="font-mono text-xs uppercase text-muted">Scroll to fly into one merge ↓</p>
      </section>
      <DiveChapter />
      <ResultChapter />
    </div>
  );
}
