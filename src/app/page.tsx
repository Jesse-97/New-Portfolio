import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import GitRiskShowcase from "@/components/GitRiskShowcase";

export default function Home() {
  return (
    <main>
      <Hero />
      <Projects />
      <GitRiskShowcase />
      <footer
        id="contact"
        className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline px-6 py-8 font-mono text-xs uppercase text-muted md:px-8"
      >
        <span>© 2026 Brooke Greeman</span>
        <div className="flex gap-6">
          <a className="py-3 transition-colors hover:text-ink" href="mailto:bgreeman97@gmail.com">
            Email
          </a>
          <a className="py-3 transition-colors hover:text-ink" href="/cv.pdf" download="BrookeGreeman_CV.pdf">
            CV
          </a>
          <a className="py-3 transition-colors hover:text-ink" href="https://github.com/Jesse-97">
            GitHub
          </a>
          <a className="py-3 transition-colors hover:text-ink" href="https://www.linkedin.com/in/brooke-greeman/">
            LinkedIn
          </a>
        </div>
      </footer>
    </main>
  );
}
