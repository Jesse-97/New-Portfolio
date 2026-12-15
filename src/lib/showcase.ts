import { scrollToY } from "./scroll";

/** Scroll into the GitRisk showcase, far enough that the camera has flown in and the panel is open. */
export function flyIntoGitRisk() {
  const dive = document.getElementById("dive");
  if (!dive) return;
  const top = dive.getBoundingClientRect().top + window.scrollY;
  const travel = dive.offsetHeight - window.innerHeight;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollToY(top + travel * 0.66, reduce ? 0 : 4.2);
}
