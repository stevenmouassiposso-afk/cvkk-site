import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/couloir-vert-logo.png.asset.json";

export function AssistantChat({
  threadId,
  initialMessages,
}: {
  threadId?: string;
  initialMessages: UIMessage[];
}) {
  const queryClient = useQueryClient();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: threadId ? "/api/assistant" : "/api/public/ask",
        ...(threadId
          ? {
              headers: async () => {
                const { data } = await supabase.auth.getSession();
                return { Authorization: `Bearer ${data.session?.access_token || ""}` };
              },
              body: { threadId },
            }
          : {
              prepareSendMessagesRequest: ({ messages }) => ({
                body: { messages: messages.slice(-20) },
              }),
            }),
      }),
    [threadId],
  );
  const { messages, sendMessage, status, stop, error } = useChat({
    id: threadId ?? "public",
    messages: initialMessages,
    transport,
    onFinish: () => {
      queryClient.invalidateQueries({ queryKey: ["assistant-threads"] });
    },
  });
  useEffect(() => {
    textarea.current?.focus();
  }, [threadId, status]);
  const busy = status === "submitted" || status === "streaming";
  return (
    <div className="assistant-chat">
      <Conversation className="min-h-0 flex-1" aria-label="Messages de la conversation">
        <ConversationContent className="gap-7 p-5 md:p-8">
          {messages.length === 0 && (
            <div className="assistant-welcome">
              <img src={logo.url} alt="Couloir Vert" />
              <h2>Parlons du Couloir Vert</h2>
            </div>
          )}
          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              <MessageContent
                className={
                  message.role === "user"
                    ? "bg-secondary text-secondary-foreground group-[.is-user]:text-secondary-foreground"
                    : "bg-transparent"
                }
              >
                {message.parts.map((part, i) =>
                  part.type === "text" ? (
                    <MessageResponse
                      key={i}
                      isAnimating={status === "streaming" && message.role === "assistant"}
                    >
                      {part.text}
                    </MessageResponse>
                  ) : null,
                )}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && <Shimmer>Recherche dans les publications…</Shimmer>}
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error.message.startsWith("{")
                ? "Réponse indisponible. Votre question reste conservée ; posez une nouvelle question pour continuer."
                : error.message}
            </p>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="assistant-composer">
        <PromptInput
          onSubmit={async ({ text: question }) => {
            if (busy || !question.trim()) return;
            setText("");
            textarea.current?.focus();
            await sendMessage({ text: question.trim() });
          }}
        >
          <PromptInputTextarea
            ref={textarea}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Votre question sur le Couloir Vert…"
            aria-label="Votre question"
            disabled={busy}
            maxLength={threadId ? 100000 : 4000}
            autoFocus
          />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit
              aria-label={busy ? "Arrêter la réponse" : "Envoyer la question"}
              title={busy ? "Arrêter la réponse" : "Envoyer la question"}
              status={status}
              onStop={stop}
              disabled={!busy && !text.trim()}
            />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
