import { createFileRoute } from "@tanstack/react-router";
import { AssistantLayout, threadsQuery } from "@/components/assistant-layout";
import { pageHead } from "@/lib/site-content";
import logo from "@/assets/couloir-vert-logo.png.asset.json";

export const Route = createFileRoute("/_authenticated/assistant/")({
  head: () =>
    pageHead(
      "Assistant Couloir Vert",
      "Posez vos questions sur le projet et retrouvez vos conversations privées.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(threadsQuery),
  component: () => (
    <AssistantLayout>
      <div className="assistant-welcome">
        <img src={logo.url} alt="Couloir Vert" />
        <h2>Vos conversations</h2>
      </div>
    </AssistantLayout>
  ),
});
