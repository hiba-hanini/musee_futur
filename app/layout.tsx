import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Musée du Futur — Explorez le passé. Imaginez le futur.",
    template: "%s | Musée du Futur",
  },
  description:
    "Musée numérique immersif présentant des expositions, des œuvres prospectives et des archives scientifiques préparées pour une recherche documentaire augmentée.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col selection:bg-cyan-400/30 selection:text-cyan-100">
        <a
          href="#main-content"
          className="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 focus:translate-y-0"
        >
          Aller au contenu principal
        </a>
        {children}
      </body>
    </html>
  );
}
