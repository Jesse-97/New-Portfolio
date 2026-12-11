import type { Metadata, Viewport } from "next";
import "./globals.css";
import ClientShell from "@/components/ClientShell";

export const metadata: Metadata = {
  title: "Brooke Greeman · Data, ML and the software around them",
  description:
    "Portfolio of Brooke Greeman. The hero galaxy is 3,000 real merges from git/git, replayed by GitRisk, a model that predicts merge conflicts.",
};

export const viewport: Viewport = {
  themeColor: "#070707",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-svh">
        <ClientShell />
        {children}
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
