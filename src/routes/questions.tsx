import { createFileRoute } from "@tanstack/react-router";
import { AssistantChat } from "@/components/assistant-chat";
import { PageCover } from "@/components/site-sections";
import { pageHead } from "@/lib/site-content";
export const Route = createFileRoute("/questions")({
  head: () =>
    pageHead(
      "Questions sur le Couloir Vert",
      "Échangez avec l’assistant du Couloir Vert et consultez les sources publiques du projet.",
    ),
  component: () => (
    <>
      <PageCover
        eyebrow="Questions & réponses"
        title="Assistant"
        accent="Couloir Vert"
        description=""
      />
      <section className="section wrap">
        <div className="assistant-workspace assistant-public">
          <AssistantChat initialMessages={[]} />
        </div>
      </section>
    </>
  ),
});
