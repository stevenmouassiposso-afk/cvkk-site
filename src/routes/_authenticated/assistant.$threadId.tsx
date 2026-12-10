import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { AssistantLayout, threadsQuery } from "@/components/assistant-layout";
import { AssistantChat } from "@/components/assistant-chat";
import { readThread } from "@/lib/assistant.functions";
import { pageHead } from "@/lib/site-content";

const threadQuery = (id: string) =>
  queryOptions({
    queryKey: ["assistant-thread", id],
    queryFn: () => readThread({ data: id }),
    staleTime: 0,
  });
export const Route = createFileRoute("/_authenticated/assistant/$threadId")({
  head: () =>
    pageHead(
      "Conversation — Assistant Couloir Vert",
      "Questions et réponses privées fondées sur les pages publiques du Couloir Vert.",
    ),
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(threadsQuery);
    await context.queryClient.fetchQuery(threadQuery(params.threadId));
  },
  component: Thread,
});
function Thread() {
  const { threadId } = Route.useParams();
  const { data } = useSuspenseQuery(threadQuery(threadId));
  return (
    <AssistantLayout activeId={threadId}>
      <AssistantChat key={threadId} threadId={threadId} initialMessages={data.messages} />
    </AssistantLayout>
  );
}
