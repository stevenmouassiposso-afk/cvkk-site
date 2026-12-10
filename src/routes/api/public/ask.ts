import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/public/ask")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { answerPublicQuestion } = await import("@/lib/assistant-public.server");
        return answerPublicQuestion(request);
      },
    },
  },
});
