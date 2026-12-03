import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AmbientField } from "@/components/game/ambient-field";
import { DocumentAssistant } from "@/components/assistant/document-assistant";

export const metadata = {
  title: "Assistant documentaire",
  description:
    "Interroger les connaissances du Musée du Futur avec un assistant connecté au corpus documentaire.",
};

export default function AssistantPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F6F6F6]">
      <AmbientField />
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <DocumentAssistant />
      </main>
      <Footer />
    </div>
  );
}
