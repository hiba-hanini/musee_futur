import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { DocumentAssistant } from "@/components/assistant/document-assistant";

export const metadata = {
  title: "Assistant documentaire",
  description:
    "Interroger les connaissances du Musée du Futur avec un assistant connecté au corpus documentaire.",
};

export default function AssistantPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FBF5D2]">
      <Navbar />
      <main id="main-content" className="flex-1">
        <DocumentAssistant />
      </main>
      <Footer />
    </div>
  );
}
