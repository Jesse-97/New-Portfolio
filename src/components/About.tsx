/** Skill tags on three orbits; each ring turns at its own speed and the tags counter-turn to stay upright. */
const ORBITS = [
  { r: 26, dur: 38, tags: ["Python", "SQL", "C++", "Java"] },
  { r: 38, dur: 54, tags: ["LightGBM", "scikit-learn", "Pandas", "FAISS", "BGE"] },
  { r: 50, dur: 72, tags: ["RAG", "FastAPI", "React", "MongoDB", "Streamlit", "Ollama"] },
];

export default function About() {
  return (
    <section id="about" className="relative grid min-h-svh items-center gap-16 bg-space px-6 py-32 md:px-8 lg:grid-cols-2 lg:gap-20" aria-labelledby="about-title">
      <div>
        <p className="font-mono text-xs uppercase text-muted">03 · About</p>
        <h2 id="about-title" className="mt-4 font-display text-6xl uppercase leading-[0.9] md:text-8xl">
          Hi, I&rsquo;m <span className="name-outline">Brooke</span>
        </h2>
        <div className="mt-10 max-w-xl space-y-5 text-lg font-light leading-relaxed text-ink/85">
          <p>
            I&rsquo;m a third-year Computer Science (AI &amp; ML) student at VIT Chennai. I like taking a model past the
            notebook: real data, an honest test split, and something a person can actually run.
          </p>
          <p>
            This summer I interned at Profinch, tuning the retrieval layer of an internal RAG platform. Outside class
            I&rsquo;m part of ACM and The Quantumplators, where I help run events.
          </p>
        </div>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[560px]" aria-label="Skills">
        <div className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-conflict shadow-[0_0_24px_6px_rgba(255,70,70,0.6)]" />
        {ORBITS.map((o) => (
          <div
            key={o.r}
            className="orbit absolute left-1/2 top-1/2 rounded-full border border-white/[0.07]"
            style={{ width: `${o.r * 2}%`, height: `${o.r * 2}%`, translate: "-50% -50%", animationDuration: `${o.dur}s` }}
          >
            {o.tags.map((t, i) => {
              const a = (i / o.tags.length) * Math.PI * 2 + o.r;
              return (
                <span
                  key={t}
                  className="orbit-tag absolute whitespace-nowrap rounded-full border border-white/10 bg-space/70 px-3 py-1.5 font-mono text-[11px] uppercase text-ink/85"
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
        ))}
      </div>
    </section>
  );
}
