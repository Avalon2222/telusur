import { clinic } from "../data/clinic.ts";
import { clausePassage, resolveRef } from "../data/library.ts";
import type { Lang, Passage, SourceIn } from "./types.ts";

export const MAX_SOURCES = 5;
const MAX_CUSTOM_TEXT = 1600;
const MAX_LABEL = 120;

/**
 * Turns the sources a browser sent into passages. Clinic clauses are looked up by
 * reference, so their text always comes from the server's own copy. A visitor's own
 * document has to travel with its text; that text is capped and never stored.
 */
export function resolveSources(sources: unknown, lang: Lang): Passage[] {
  if (!Array.isArray(sources)) return [];
  const out: Passage[] = [];
  for (const raw of sources.slice(0, MAX_SOURCES)) {
    if (!raw || typeof raw !== "object") continue;
    const source = raw as SourceIn;
    if (typeof source.ref !== "string" || source.ref.length > 120) continue;
    const clinicRef = resolveRef(source.ref);
    if (clinicRef) {
      out.push(clausePassage(clinicRef.doc, clinicRef.clauseIndex, lang));
      continue;
    }
    if (!source.ref.startsWith("up-") || typeof source.text !== "string" || !source.text.trim()) continue;
    const label = clip(source.docLabel || "Dokumen", MAX_LABEL);
    out.push({
      ref: source.ref,
      docId: source.ref.split("#")[0]!,
      custom: true,
      docLabel: label,
      docTitle: clip(source.docTitle || label, MAX_LABEL),
      where: clip(source.where || "", 40),
      text: clip(source.text, MAX_CUSTOM_TEXT),
    });
  }
  return out;
}

/**
 * Who to ask when the documents have no answer: the owner of the closest document when
 * the question is at least near its subject, otherwise the admin office.
 */
export function contactFor(passages: Passage[], lang: Lang, coverage = 1): string {
  const first = passages[0];
  const owner = first && !first.custom && coverage >= 0.4 ? resolveRef(first.ref)?.doc.owner[lang] : undefined;
  return owner ?? clinic.fallbackContact[lang];
}

function clip(text: string, max: number): string {
  return text.replace(/\s+/g, " ").trim().slice(0, max);
}
