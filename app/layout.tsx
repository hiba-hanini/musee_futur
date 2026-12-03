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
      <head>
        {/* Polices officielles du Louvre : EB Garamond, Montserrat et Roboto */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Montserrat:wght@400;500;600;700&family=Roboto:wght@300;400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-[#1A1A1A] selection:bg-[#007A7C] selection:text-white">
        {children}
      </body>
    </html>
  );
}
