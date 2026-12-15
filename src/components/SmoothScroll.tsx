"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSite } from "@/lib/store";
import { setLenis } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

/** One scroll source for the whole site: Lenis drives GSAP's ticker and ScrollTrigger. */
export default function SmoothScroll() {
  const setReducedMotion = useSite((s) => s.setReducedMotion);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(reduce.matches);
    if (reduce.matches) return;

    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, anchors: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      setLenis(null);
      lenis.destroy();
    };
  }, [setReducedMotion]);

  return null;
}
