/**
 * AI support chat endpoint (Claude via the official Anthropic SDK).
 *
 *   GET  /api/chat  → { configured: boolean }  (no secrets exposed)
 *   POST /api/chat  → { reply: string }        body: { messages: {role, content}[] }
 *
 * Configuration (server-side env, see .env.example):
 *   ANTHROPIC_API_KEY  required to enable AI replies
 *   ANTHROPIC_MODEL    optional, defaults to claude-opus-5-5
 * Without a key the widget shows a "not connected" state; nothing is simulated.
 */
import Anthropic from "@anthropic-ai/sdk";
import { connection } from "next/server";
import { SYSTEM_PROMPT } from "@/lib/chat/knowledge";
import { checkRateLimit } from "@/lib/chat/rate-limit";

const DEFAULT_MODEL = "claude-opus-5-5";
/** Models that accept the server-side refusal `fallbacks` parameter. */
const FALLBACK_MODELS = new Set([
  "claude-opus-5-5",
  "claude-opus-5",
  "claude-sonnet-5-5",
  "claude-fable-5-1",
  "claude-fable-5-2",
]);

const MAX_BODY_BYTES = 24_000;
const MAX_MESSAGES = 16;
const MAX_MESSAGE_CHARS = 1_000;

type ChatMessage = { role: "user" | "assistant"; content: string };

let client: Anthropic | null = null;
function getClient() {
  // Created lazily so the build never needs an API key.
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 60_000, maxRetries: 1 });
  return client;
}

const isConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY?.trim());

const json = (body: unknown, status = 200, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

export async function GET() {
  await connection(); // evaluate env at request time, not at build
  return json({ configured: isConfigured() });
}

const INVALID = "Invalid request.";

function parseMessages(value: unknown): { messages: ChatMessage[] } | { error: string } {
  if (!value || typeof value !== "object") return { error: INVALID };
  const list = (value as { messages?: unknown }).messages;
  if (!Array.isArray(list) || list.length === 0 || list.length > MAX_MESSAGES) return { error: INVALID };

  const messages: ChatMessage[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") return { error: INVALID };
    const { role, content } = item as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return { error: INVALID };
    const text = content.trim();
    if (!text) return { error: "Please enter a message." };
    if (text.length > MAX_MESSAGE_CHARS * (role === "assistant" ? 4 : 1)) {
      return { error: `Please keep messages under ${MAX_MESSAGE_CHARS} characters.` };
    }
    messages.push({ role, content: text });
  }
  // Must start and end with the visitor.
  if (messages[0].role !== "user" || messages[messages.length - 1].role !== "user") return { error: INVALID };
  return { messages };
}

function clientId(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/** Rejects cross-site browser requests (basic abuse protection). */
function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetches from some browsers omit it
  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, 403);

  if (!isConfigured()) {
    return json({ error: "unconfigured", message: "The AI assistant isn't connected yet." }, 503);
  }

  const limit = checkRateLimit(clientId(request));
  if (!limit.ok) {
    return json(
      { error: "rate_limited", message: "You're sending messages quickly — please wait a moment and try again." },
      429,
      { "Retry-After": String(limit.retryAfter) },
    );
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "too_large", message: "That message is too long." }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "invalid", message: "Invalid request." }, 400);
  }
  const parsed = parseMessages(body);
  if ("error" in parsed) return json({ error: "invalid", message: parsed.error }, 400);
  const { messages } = parsed;

  const model = process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL;
  const useFallbacks = FALLBACK_MODELS.has(model);

  try {
    const response = await getClient().beta.messages.create({
      model,
      max_tokens: 16000,
      output_config: { effort: "low" }, // conversational support: fast, concise replies
      // Stable system prompt first, cached across requests.
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages,
      ...(useFallbacks
        ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
        : {}),
    });

    if (response.stop_reason === "refusal") {
      return json({
        reply:
          "I'm not able to help with that request. For questions about our products or your project, please use our contact form at /contact.",
      });
    }

    const reply = response.content
      .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();

    if (!reply) {
      return json({ error: "empty", message: "I couldn't generate a reply. Please try rephrasing your question." }, 502);
    }
    return json({ reply });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return json({ error: "busy", message: "Our assistant is busy right now. Please try again in a minute." }, 503);
    }
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
      console.error("[chat] Anthropic credentials rejected — check ANTHROPIC_API_KEY.");
      return json({ error: "unavailable", message: "The assistant is temporarily unavailable." }, 503);
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`[chat] Anthropic API error ${error.status ?? "(no status)"}: ${error.message}`);
      return json({ error: "unavailable", message: "The assistant is temporarily unavailable. Please try again." }, 502);
    }
    console.error("[chat] Unexpected error:", error instanceof Error ? error.message : error);
    return json({ error: "unavailable", message: "Something went wrong. Please try again." }, 500);
  }
}
