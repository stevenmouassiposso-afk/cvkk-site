// Remplace @lovable.dev/ai-gateway : appel direct à l'API « Responses » d'OpenAI
// (ou de tout service compatible), en flux SSE.
//
// Variables d'environnement :
//   OPENAI_API_KEY  (obligatoire)  clé API
//   AI_MODEL        (facultatif)   modèle, par défaut "gpt-5-mini"
//   AI_BASE_URL     (facultatif)   par défaut "https://api.openai.com/v1"
import { serverEnv } from "./env";

export type ResponsesInputItem = {
  role: "user" | "assistant" | "system" | "developer";
  content: string;
};

export type ResponseStreamEvent = {
  type: string;
  delta?: string;
  [key: string]: unknown;
};

export class GatewayError extends Error {
  readonly httpStatus: number;
  readonly code: string;
  readonly ids: Record<string, string | null>;
  constructor(message: string, httpStatus: number, code: string, requestId: string | null) {
    super(message);
    this.name = "GatewayError";
    this.httpStatus = httpStatus;
    this.code = code;
    this.ids = { requestId };
  }
}

type StreamParams = {
  model: string;
  instructions: string;
  input: ResponsesInputItem[];
};

export async function streamResponse(
  params: StreamParams,
  options: { signal?: AbortSignal } = {},
): Promise<AsyncIterable<ResponseStreamEvent>> {
  const apiKey = serverEnv("OPENAI_API_KEY");
  if (!apiKey) throw new GatewayError("OPENAI_API_KEY manquante", 503, "missing_api_key", null);
  const baseUrl = (serverEnv("AI_BASE_URL") ?? "https://api.openai.com/v1").replace(/\/+$/, "");
  // Le modèle choisi dans le code (ex. "openai/gpt-6-astra") peut être remplacé par AI_MODEL.
  const model = serverEnv("AI_MODEL") ?? "gpt-5-mini";

  const response = await fetch(`${baseUrl}/responses`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      instructions: params.instructions,
      input: params.input,
      stream: true,
      store: false,
    }),
    ...(options.signal ? { signal: options.signal } : {}),
  });

  const requestId = response.headers.get("x-request-id");
  if (!response.ok || !response.body) {
    let code = "http_error";
    try {
      const body = (await response.json()) as { error?: { code?: string; type?: string } };
      code = body.error?.code ?? body.error?.type ?? code;
    } catch {
      /* corps non JSON */
    }
    // 402 = crédits épuisés (même sémantique que la passerelle Lovable)
    const status = code === "insufficient_quota" ? 402 : response.status;
    throw new GatewayError(`Erreur du service IA (${response.status})`, status, code, requestId);
  }

  return parseSse(response.body, requestId);
}

async function* parseSse(
  body: ReadableStream<Uint8Array>,
  requestId: string | null,
): AsyncGenerator<ResponseStreamEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index: number;
      while ((index = buffer.indexOf("\n\n")) !== -1) {
        const chunk = buffer.slice(0, index);
        buffer = buffer.slice(index + 2);
        const data = chunk
          .split("\n")
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trimStart())
          .join("\n");
        if (!data || data === "[DONE]") continue;
        let event: ResponseStreamEvent;
        try {
          event = JSON.parse(data) as ResponseStreamEvent;
        } catch {
          continue;
        }
        if (event.type === "error" || event.type === "response.failed") {
          throw new GatewayError("Le service IA a renvoyé une erreur", 502, event.type, requestId);
        }
        yield event;
      }
    }
  } finally {
    reader.releaseLock();
  }
}
