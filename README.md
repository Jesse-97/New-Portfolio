# Brooke Greeman · Portfolio

**Live: [brooke.greeman.in](https://brooke.greeman.in)**

A scroll-driven portfolio set inside a galaxy where every star is a real merge from the [git/git](https://github.com/git/git) repository. Red stars are merges that conflicted, violet ones merged cleanly. The data comes from my project [GitRisk](https://github.com/Jesse-97/GitRisk), which replays thousands of real merges to learn which ones will break.

![Hero: the name over a galaxy of 3,000 git merges](docs/screenshots/hero.jpg)

## What's on the page

| | |
|---|---|
| **01 · Projects**<br>A draggable 3D carousel of the things I've built: GitRisk, LexRAG, churn prediction, Whatson, F1 Hub, Vision Voting and this site. | ![Projects carousel](docs/screenshots/projects.jpg) |
| **02 · GitRisk deep dive**<br>The camera flies into one real merge from git/git and shows the signals the model reads before the merge runs. | ![Flying into one merge](docs/screenshots/dive.jpg) |
| **GitRisk in use**<br>A recorded run of the GitRisk CLI ranking the open branches of a repo it was never trained on. | ![GitRisk terminal output](docs/screenshots/in-use.jpg) |
| **03 · About**<br>A short bio and my skills, set on orbits that draw in as you scroll. | ![About section with skill orbits](docs/screenshots/about.jpg) |
| **04 · Contact**<br>Copy my email or download my CV. | ![Contact section](docs/screenshots/contact.jpg) |

<p align="center"><img src="docs/screenshots/mobile.jpg" alt="The site on a phone" width="260"></p>

## Built with

- **Next.js 16** (App Router) and **React 19**
- **React Three Fiber**, **three.js** and custom GLSL shaders for the galaxy
- **GSAP** (ScrollTrigger) and **Lenis** for scroll-driven motion
- **Tailwind CSS v4** for styling, **zustand** for shared state
- Hosted on **Vercel**, with DNS on **Cloudflare**

## Run it locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Where the stars come from

`public/data/points.json` holds 3,000 merges replayed from git/git and scored by GitRisk. To regenerate it from a local GitRisk checkout:

```bash
python scripts/export_points.py --gitrisk ../GitRisk
```

## Layout

```
src/app/          page, layout and global styles
src/components/   one component per section (Hero, Projects, About, Contact...)
src/components/canvas/   the WebGL galaxy and merge animation
src/content/projects.ts  the project cards' text and links
public/data/      galaxy star data
```

© 2026 Brooke Greeman
