export type Project = {
  slug: string;
  name: string;
  line: string;
  metric: { value: string; label: string };
  stack: string[];
  image?: { src: string; alt: string; tone?: "chart" };
  links: { label: string; href: string }[];
  /** Big outlined text for projects with no screenshot. */
  poster?: string;
  /** GitRisk opens its in-page showcase instead of a link. */
  showcase?: boolean;
};

export const PROJECTS: Project[] = [
  {
    slug: "gitrisk",
    name: "GitRisk",
    line: "Predicts which git merges will conflict, before anyone runs them.",
    metric: { value: "0.866", label: "PR-AUC on unseen merges, vs 0.600 for the best rule" },
    stack: ["Python", "LightGBM", "git merge-tree", "Streamlit", "pipx CLI"],
    poster: "345 / 3,000",
    links: [{ label: "Code", href: "https://github.com/Jesse-97/GitRisk" }],
    showcase: true,
  },
  {
    slug: "lexrag",
    name: "LexRAG",
    line: "Legal Q&A that cites the exact clause it used, or says it doesn't know.",
    metric: { value: "Clause-level", label: "citations, with a confidence gate before the LLM" },
    stack: ["FastAPI", "React", "MongoDB", "BGE", "FAISS", "MiniLM reranker", "Ollama"],
    image: { src: "/work/lexrag.webp", alt: "LexRAG answering a question about a law firm's duties, marked high confidence" },
    links: [{ label: "Code", href: "https://github.com/Jesse-97/LexRAG" }],
  },
  {
    slug: "churn",
    name: "Churn prediction",
    line: "Flags which telecom customers are about to leave, and shows why.",
    metric: { value: "0.83", label: "ROC-AUC on 7,032 customers" },
    stack: ["XGBoost", "SHAP", "SMOTE", "FastAPI", "Streamlit"],
    image: { src: "/work/churn.webp", alt: "SHAP chart: month-to-month contracts drive churn the most", tone: "chart" },
    links: [
      { label: "Live", href: "https://churn-prediction-6iyp6zbysqzo6yju8biqdk.streamlit.app/" },
      { label: "Code", href: "https://github.com/Jesse-97/churn-prediction" },
    ],
  },
  {
    slug: "sentiment",
    name: "Whatson",
    line: "Reads the mood of a topic on Twitter, with two sentiment models checking each other.",
    metric: { value: "1,200", label: "IPL tweets scored by VADER and TextBlob" },
    poster: "58% +",
    stack: ["Python", "VADER", "TextBlob", "Pandas", "Streamlit"],
    links: [
      { label: "Live", href: "https://whatson.streamlit.app/" },
      { label: "Code", href: "https://github.com/Jesse-97/Sentiment-dashboard" },
    ],
  },
  {
    slug: "f1",
    name: "F1 Hub 2026",
    line: "A broadcast-style hub for the 2026 season, with a 3D Monaco circuit.",
    metric: { value: "3D", label: "circuit map in React Three Fiber" },
    stack: ["React", "Vite", "React Three Fiber", "Tailwind v4", "Framer Motion"],
    image: { src: "/work/f1.webp", alt: "F1 Hub's live Monaco circuit beside a live telemetry table" },
    links: [{ label: "Code", href: "https://github.com/Jesse-97/F1" }],
  },
  {
    slug: "voting",
    name: "Vision Voting",
    line: "Create a poll, share it, and watch the votes chart themselves.",
    metric: { value: "Full stack", label: "React front end, Express and Prisma API, bcrypt auth" },
    stack: ["React", "Express", "Prisma", "bcrypt"],
    image: { src: "/work/voting.webp", alt: "Vision's glowing V logo" },
    links: [
      { label: "Live", href: "https://vision.greeman.in/" },
      { label: "Code", href: "https://github.com/Jesse-97/Voting-System" },
    ],
  },
  {
    slug: "flowers",
    name: "Garden Of Words",
    line: "Glowing flowers made of points of light that grow from the stem up and bloom on screen.",
    metric: { value: "0 libraries", label: "one index.html in raw WebGL, no build step" },
    stack: ["WebGL", "GLSL", "JavaScript"],
    image: { src: "/work/flowers.webp", alt: "A night garden of glowing point-cloud sunflowers, lilies, daisies and lavender" },
    links: [
      { label: "Live", href: "https://flowers.greeman.in/" },
      { label: "Code", href: "https://github.com/Jesse-97/Flowers" },
    ],
  },
  {
    slug: "portfolio",
    name: "This portfolio",
    line: "A scroll story through a galaxy where every star is a real merge.",
    metric: { value: "3,000", label: "real git/git merges rendered as stars in WebGL" },
    stack: ["Next.js", "React Three Fiber", "GLSL", "GSAP", "Lenis", "Tailwind v4"],
    image: { src: "/work/portfolio.webp", alt: "The portfolio's spiral galaxy, where each star is a real git merge" },
    links: [{ label: "Code", href: "https://github.com/Jesse-97/New-Portfolio" }],
  },
];
