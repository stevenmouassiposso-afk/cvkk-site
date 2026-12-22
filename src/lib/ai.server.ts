// Moteur de l'assistant Couloir Vert.
//
// Par défaut : Vercel AI Gateway, authentifié automatiquement par le jeton OIDC
// que Vercel transmet à chaque fonction (en-tête x-vercel-oidc-token).
// Aucune clé à créer ni à stocker sur un déploiement Vercel.
//
// Avec GEMINI_API_KEY (clé gratuite Google AI Studio), l'assistant utilise Gemini.
//
// Variables d'environnement (toutes facultatives) :
//   GEMINI_API_KEY      clé Gemini (prioritaire si présente)
//   AI_MODEL            modèles à essayer dans l'ordre, séparés par des virgules
//                       (défaut : modèles éligibles aux crédits gratuits d'AI Gateway)
//   AI_GATEWAY_API_KEY  clé AI Gateway (utile hors Vercel, ex. en local)
//   AI_BASE_URL         autre service compatible « Chat Completions »
//   OPENAI_API_KEY      clé pour AI_BASE_URL (ex. https://api.openai.com/v1)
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

const GATEWAY_URL = "https://ai-gateway.vercel.sh/v1";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const DEFAULT_MODELS = [
  "mistral/mistral-5-nano",
  "meta/muse-glimmer-1.5",
  "nvidia/nemotron-3.5-lightning-free",
];

function endpoint(oidcToken?: string | null) {
  const gemini = serverEnv("GEMINI_API_KEY");
  if (gemini) return { baseUrl: GEMINI_URL, token: gemini, models: GEMINI_MODELS, gemini: true };
  const customUrl = serverEnv("AI_BASE_URL");
  if (customUrl) {
    return {
      baseUrl: customUrl.replace(/\/+$/, ""),
      token: serverEnv("OPENAI_API_KEY"),
      models: DEFAULT_MODELS,
      gemini: false,
    };
  }
  return {
    baseUrl: GATEWAY_URL,
    token: serverEnv("AI_GATEWAY_API_KEY") || oidcToken || serverEnv("VERCEL_OIDC_TOKEN"),
    models: DEFAULT_MODELS,
    gemini: false,
  };
}

export async function streamResponse(
  params: StreamParams,
  options: { signal?: AbortSignal; oidcToken?: string | null } = {},
): Promise<AsyncIterable<ResponseStreamEvent>> {
  const { baseUrl, token, models: defaults, gemini } = endpoint(options.oidcToken);
  if (!token) throw new GatewayError("Service IA non configuré", 503, "missing_credentials", null);

  const models = (serverEnv("AI_MODEL") ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  const candidates = models.length ? models : defaults;

  const messages = [
    { role: "system", content: params.instructions },
    ...params.input.map((m) => ({
      role: m.role === "developer" ? "system" : m.role,
      content: m.content,
    })),
  ];

  let lastError: GatewayError | null = null;
  for (const model of candidates) {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        ...(gemini ? { reasoning_effort: "low" } : {}),
      }),
      ...(options.signal ? { signal: options.signal } : {}),
    });
    const requestId = response.headers.get("x-request-id") ?? response.headers.get("x-vercel-id");
    if (response.ok && response.body) return parseChatStream(response.body, requestId);

    let code = "http_error";
    try {
      const body = (await response.json()) as { error?: { code?: string; type?: string } };
      code = body.error?.code ?? body.error?.type ?? code;
    } catch {
      /* corps non JSON */
    }
    lastError = new GatewayError(
      `Erreur du service IA (${response.status}, ${model})`,
      response.status,
      code,
      requestId,
    );
    console.error(`[assistant] ${model} : HTTP ${response.status} ${code}`);
    // Erreur d'authentification : inutile d'essayer un autre modèle.
    if (response.status === 401) break;
  }
  throw lastError ?? new GatewayError("Service IA indisponible", 503, "unavailable", null);
}

// Convertit le flux « Chat Completions » en événements de type « Responses »
// attendus par assistant.server.ts et assistant-public.server.ts.
async function* parseChatStream(
  body: ReadableStream<Uint8Array>,
  requestId: string | null,
): AsyncGenerator<ResponseStreamEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finish: string | null = null;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index: number;
      while ((index = buffer.indexOf("\n")) !== -1) {
        const line = buffer.slice(0, index).trim();
        buffer = buffer.slice(index + 1);
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        let chunk: {
          error?: unknown;
          choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
        };
        try {
          chunk = JSON.parse(data);
        } catch {
          continue;
        }
        if (chunk.error) {
          throw new GatewayError("Erreur du service IA", 502, "stream_error", requestId);
        }
        const choice = chunk.choices?.[0];
        const delta = choice?.delta?.content;
        if (delta) yield { type: "response.output_text.delta", delta };
        if (choice?.finish_reason) finish = choice.finish_reason;
      }
    }
  } finally {
    reader.releaseLock();
  }
  // Une réponse coupée par la longueur maximale reste exploitable.
  if (finish === "length") console.warn("[assistant] réponse tronquée (longueur maximale)");
  yield { type: "response.completed" };
}
