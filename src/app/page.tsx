import About from "@/components/About";
import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import GitRiskShowcase from "@/components/GitRiskShowcase";

export default function Home() {
  return (
    <main>
      <Hero />
      <Projects />
      <GitRiskShowcase />
      <About />
      <Contact />
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline bg-space px-6 py-8 font-mono text-xs uppercase text-muted md:px-8">
        <span>© 2026 Brooke Greeman</span>
        <span>Every star is a real merge from git/git</span>
      </footer>
    </main>
  );
}
