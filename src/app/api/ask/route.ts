import { askModel } from "@/lib/agent";
import { LIMIT_PER_WINDOW, originAllowed, rateLimit } from "@/lib/guard";
import { notFoundAnswer, quickAnswer } from "@/lib/quick";
import { contactFor, resolveSources } from "@/lib/sources";
import { detectLang } from "@/lib/text";
import type { AskReply, AskTurn, Lang } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_QUESTION = 500;
/** Below this share of the question in the best passage, the model is not even asked. */
const MIN_COVERAGE_FOR_MODEL = 0.3;

function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

/**
 * Answers a question from the passages the browser's search picked. With GROQ_API_KEY
 * set, a language model writes the answer with citations; without it, or when the model
 * is busy, quick mode quotes the documents directly. Nothing is stored or logged except
 * how the answer was produced.
 */
export async function POST(request: Request) {
  if (!originAllowed(request.headers)) return json(403, { error: "forbidden" });

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0]!.trim() || "anon";
  const quota = rateLimit(ip);
  const quotaHeaders = {
    "RateLimit-Limit": String(LIMIT_PER_WINDOW),
    "RateLimit-Remaining": String(quota.remaining),
    "RateLimit-Reset": String(quota.resetSeconds),
  };
  if (quota.blocked) return json(429, { error: "rate_limit" }, { ...quotaHeaders, "Retry-After": String(quota.resetSeconds) });

  let payload: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 30_000) throw new Error("too large");
    payload = JSON.parse(raw || "{}");
  } catch {
    return json(400, { error: "bad_request" }, quotaHeaders);
  }

  const question = typeof payload.question === "string" ? payload.question.trim().slice(0, MAX_QUESTION) : "";
  if (!question) return json(400, { error: "bad_request" }, quotaHeaders);
  const uiLang: Lang = payload.lang === "en" ? "en" : "id";
  const lang = detectLang(question) ?? uiLang;
  const passages = resolveSources(payload.sources, lang);
  const found = payload.found === true;
  const coverage = typeof payload.coverage === "number" ? payload.coverage : 0;
  const history: AskTurn[] = (Array.isArray(payload.history) ? payload.history : [])
    .filter((turn): turn is AskTurn => Boolean(turn) && (turn.role === "user" || turn.role === "assistant") && typeof turn.content === "string")
    .slice(-4);

  const contact = contactFor(passages, lang, coverage);
  const quick = () => json(200, { ...quickAnswer(question, passages, found, lang, contact), lang } satisfies AskReply, quotaHeaders);

  const key = process.env.GROQ_API_KEY || process.env.ASK_API_KEY;
  if (!key || !passages.length || coverage < MIN_COVERAGE_FOR_MODEL) return quick();

  const started = Date.now();
  const result = await askModel(key, question, passages, history, lang);
  // Only how the answer was produced is logged, never the question or the documents.
  console.info("[ask]", JSON.stringify({ mode: result.reply ? "ai" : "quick", attempts: result.attempts, sources: passages.length, custom: passages.some((p) => p.custom), ms: Date.now() - started }));

  if (!result.reply) return quick();
  const reply: AskReply = result.reply.notFound
    ? { answer: notFoundAnswer(lang, contact), cited: [], notFound: true, mode: "ai", model: result.reply.model, lang }
    : { ...result.reply, mode: "ai", lang };
  return json(200, reply, quotaHeaders);
}
