import { Navbar } from "@/components/layout/navbar";
import { AmbientField } from "@/components/game/ambient-field";
import { DocumentAssistant } from "@/components/assistant/document-assistant";

export const metadata = {
  title: "Assistant documentaire",
  description:
    "Interroger les connaissances du Musée du Futur avec un assistant connecté au corpus documentaire.",
};

export default function AssistantPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#02050f]">
      <AmbientField />
      <Navbar />
      <main id="main-content" className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <DocumentAssistant />
      </main>
    </div>
  );
}
