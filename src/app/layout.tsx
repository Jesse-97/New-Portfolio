import type { Metadata, Viewport } from "next";
import "./globals.css";
import ClientShell from "@/components/ClientShell";

const SITE = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";
const TITLE = "Brooke Greeman · Portfolio";
const DESCRIPTION =
  "I build models that leave the notebook. ML, RAG and data projects, and a galaxy of 3,000 real git merges that my model GitRisk learned to predict.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Brooke Greeman",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Brooke Greeman's name over a galaxy of git merges" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] },
};

// Runs before first paint, so a repeat visit never flashes the loader's counter.
const SEEN = `try{if(sessionStorage.getItem("bg-intro"))document.documentElement.setAttribute("data-seen","")}catch(e){}`;

export const viewport: Viewport = {
  themeColor: "#070707",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SEEN }} />
      </head>
      <body className="min-h-svh">
        <ClientShell />
        {children}
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
