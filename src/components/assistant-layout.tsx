import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listThreads, createThread, deleteThread } from "@/lib/assistant.functions";

export const threadsQuery = queryOptions({
  queryKey: ["assistant-threads"],
  queryFn: () => listThreads(),
});

export function AssistantLayout({
  children,
  activeId,
}: {
  children: ReactNode;
  activeId?: string;
}) {
  const { data: threads } = useSuspenseQuery(threadsQuery);
  const create = useServerFn(createThread);
  const remove = useServerFn(deleteThread);
  const navigate = useNavigate();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <section className="assistant-page">
      <div className="wrap">
        <div className="eyebrow">Couloir Vert · Questions & réponses</div>
        <h1>Assistant Couloir Vert</h1>
        <div className="assistant-workspace">
          <aside className="assistant-sidebar">
            <Button
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError("");
                try {
                  const thread = await create();
                  await client.invalidateQueries({ queryKey: ["assistant-threads"] });
                  await navigate({ to: "/assistant/$threadId", params: { threadId: thread.id } });
                } catch {
                  setError("Impossible de créer la conversation.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Plus /> Nouvelle conversation
            </Button>
            <nav aria-label="Vos conversations">
              {threads.map((thread) => (
                <div
                  className="assistant-thread"
                  key={thread.id}
                  data-active={thread.id === activeId}
                >
                  <Link
                    to="/assistant/$threadId"
                    params={{ threadId: thread.id }}
                    title={thread.title}
                  >
                    {thread.title}
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Supprimer ${thread.title}`}
                    title="Supprimer la conversation"
                    onClick={async () => {
                      if (!window.confirm("Supprimer cette conversation ?")) return;
                      try {
                        await remove({ data: thread.id });
                        await client.invalidateQueries({ queryKey: ["assistant-threads"] });
                        if (activeId === thread.id) await navigate({ to: "/assistant" });
                      } catch {
                        setError("Suppression impossible.");
                      }
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </nav>
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}
          </aside>
          {children}
        </div>
      </div>
    </section>
  );
}
