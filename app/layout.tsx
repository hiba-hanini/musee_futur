import type { Metadata } from "next";
import { CasseMusee } from "@/components/game/casse-musee";
import { EnqueteProvider } from "@/components/enquete/EnqueteContext";
import "@/components/enquete/enquete.css";
import { McpBridgeProvider } from "@/components/mcp/mcp-bridge-provider";
import { McpGeminiChat } from "@/components/mcp/mcp-gemini-chat";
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
      <body className="min-h-full flex flex-col selection:bg-[#EFBB55]/60 selection:text-[#441004]">
        <EnqueteProvider>
          <a
            href="#main-content"
            className="fixed top-2 left-2 z-[60] -translate-y-20 bg-[#441004] px-4 py-3 text-sm font-semibold text-[#FBF5D2] focus:translate-y-0"
          >
            Aller au contenu principal
          </a>
          <McpBridgeProvider>
            {children}
            <McpGeminiChat />
            <CasseMusee />
          </McpBridgeProvider>
        </EnqueteProvider>
      </body>
    </html>
  );
}
